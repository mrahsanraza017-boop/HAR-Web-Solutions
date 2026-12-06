import re
import socket
import asyncio
import httpx
from urllib.parse import urlparse, unquote, quote_plus
from bs4 import BeautifulSoup
from typing import Tuple, List, Dict, Any, Optional
from app.core.constants import SOCIAL_DOMAINS, DIRECTORY_DOMAINS, DIRECTORY_PATH_PATTERNS
from app.config import settings
from app.services.contact_extractor import extract_clean_email, extract_social_links

# Headers for respectful public query lookups
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9,de;q=0.8"
}

SHORTENER_DOMAINS = (
    "bit.ly", "tinyurl.com", "goo.gl", "ow.ly", "t.co", "rb.gy",
    "is.gd", "rebrand.ly", "shorturl.at", "linktr.ee", "bio.link",
    "beacons.ai", "taplink.cc"
)

STOP_WORDS = {
    "llc", "inc", "ltd", "gmbh", "co", "corp", "corporation", "limited", "pty",
    "company", "services", "service", "solutions", "solution", "group", "enterprises",
    "and", "the", "of", "in", "at", "by", "for", "to", "your", "best", "pro", "pros"
}

GENERIC_NICHE_WORDS = {
    "roofing", "roofer", "roofers", "roof", "plumbing", "plumber", "plumbers",
    "dental", "dentist", "clinic", "clinics", "solar", "construction", "contractor",
    "contractors", "cleaning", "cleaners", "hvac", "heating", "cooling", "air",
    "conditioning", "real", "estate", "agency", "agencies", "landscaping", "lawn",
    "care", "auto", "repair", "mechanic", "mechanics", "beauty", "spa", "interior",
    "design", "studio", "brothers", "sons", "family", "local", "emergency", "home", "house"
}

def _extract_host(url: str) -> str:
    if not url:
        return ""
    u = url.strip()
    if u and not u.startswith(("http://", "https://")):
        u = "https://" + u.lstrip("/")
    parsed = urlparse(u)
    host = (parsed.hostname or "").lower().strip(".")
    if host.startswith("www."):
        host = host[4:]
    return host

def _host_matches_domain(host: str, domain: str) -> bool:
    if not host or not domain:
        return False
    dom = domain.lower().strip().strip(".")
    if dom.startswith("www."):
        dom = dom[4:]
    return host == dom or host.endswith("." + dom)

def is_shortener_or_bio_domain(url: str) -> bool:
    host = _extract_host(url)
    return any(_host_matches_domain(host, d) for d in SHORTENER_DOMAINS)

def is_social_domain(url: str) -> bool:
    if not url:
        return False
    host = _extract_host(url)
    all_social = list(SOCIAL_DOMAINS) + ["wa.me", "whatsapp.com", "linktr.ee"]
    return any(_host_matches_domain(host, s) for s in all_social)

def is_directory_domain(url: str, business_name: Optional[str] = None) -> bool:
    if not url:
        return False
    parsed = urlparse(url.strip() if url.strip().startswith(("http://", "https://")) else f"https://{url.strip()}")
    host = _extract_host(url)
    path = parsed.path.lower()

    # 1. Exact domain / subdomain match against known directories
    if any(_host_matches_domain(host, d) for d in DIRECTORY_DOMAINS):
        return True
    if re.match(r"^(?:[a-z0-9-]+\.)*(yelp|yellowpages|checkatrade|gelbeseiten|cylex|hotfrog|tripadvisor|trustpilot|birdeye)\.[a-z]{2,6}(?:\.[a-z]{2})?$", host):
        return True

    # 2. Profile path patterns (only treat as directory if NONE of the business's distinctive brand words are in the domain)
    if business_name and any(p in path for p in DIRECTORY_PATH_PATTERNS):
        tokens = _tokenize_business(business_name)
        brand_tokens = tokens["brand"] or tokens["all"]
        dom_alpha = re.sub(r"[^a-z0-9]", "", host)
        if brand_tokens and not any(len(t) >= 4 and t in dom_alpha for t in brand_tokens):
            return True

    return False

def _tokenize_business(name: str, city: str = "") -> Dict[str, List[str]]:
    s = (name or "").lower()
    for pat, repl in [("'s", "s"), ("\u2019s", "s"), ("'", ""), ("\u2019", "")]:
        s = s.replace(pat, repl)
    s = re.sub(r"[^a-z0-9\s]", " ", s)
    city_words = set(re.sub(r"[^a-z0-9\s]", " ", (city or "").lower()).split())
    all_words: List[str] = []
    brand_words: List[str] = []
    for w in s.split():
        if len(w) < 2 or w in STOP_WORDS:
            continue
        if w not in all_words:
            all_words.append(w)
        if len(w) >= 3 and w not in city_words and w not in GENERIC_NICHE_WORDS and w not in brand_words:
            brand_words.append(w)
    return {"all": all_words, "brand": brand_words, "city": list(city_words)}

def clean_url(url: str) -> str:
    """Normalize and clean URL"""
    if not url:
        return ""
    url = url.strip()
    if not url.startswith("http://") and not url.startswith("https://"):
        url = "https://" + url
    return url

class WebsiteVerificationEngine:
    """
    Autonomous Multi-Signal Website Verification Engine.
    Distinguishes independent official websites from directories, social media profiles, and aggregators.
    """

    def __init__(self, timeout: float = 12.0, serpapi_key: Optional[str] = None):
        self.timeout = timeout
        self.serpapi_key = serpapi_key

    async def verify_business_website(
        self,
        business_name: str,
        city: str,
        country_name: str,
        maps_website_field: Optional[str] = None,
        maps_url: Optional[str] = None,
        known_phone: Optional[str] = None,
        screen_confirmed_no_web: bool = False,
        discovery_source: str = "unknown",
        category_name: str = ""
    ) -> Tuple[str, Optional[str], Dict[str, Optional[str]], Optional[str], List[Dict[str, Any]]]:
        """
        Executes multi-step verification pipeline.
        Returns:
            (website_status, official_website_url, social_links, discovered_email, evidence_list)
        """
        evidence_list = []
        social_links = {"facebook_url": None, "instagram_url": None, "linkedin_url": None}
        discovered_email = None

        # STEP 1: Inspect Google Maps website field
        if maps_website_field:
            maps_web_clean = clean_url(maps_website_field)

            # Unwrap URL shorteners / bio links if encountered
            if is_shortener_or_bio_domain(maps_web_clean):
                unwrapped_url, bio_urls = await self._unwrap_shortener_or_bio(maps_web_clean)
                if unwrapped_url and not is_social_domain(unwrapped_url) and not is_directory_domain(unwrapped_url, business_name=business_name) and not is_shortener_or_bio_domain(unwrapped_url):
                    evidence_list.append({
                        "evidence_type": "GOOGLE_MAPS_DOMAIN_VALIDATION",
                        "query_used": f"GET {maps_web_clean}",
                        "source_url": unwrapped_url,
                        "finding": f"Shortened profile link resolved to official website '{unwrapped_url}'.",
                        "verification_result": "CONFIRMED_ACTIVE_WEBSITE"
                    })
                    return "WEBSITE_FOUND", unwrapped_url, social_links, discovered_email, evidence_list
                for bu in bio_urls:
                    if not is_social_domain(bu) and not is_directory_domain(bu, business_name=business_name) and self._result_matches_business(business_name, city, bu, business_name, city):
                        evidence_list.append({
                            "evidence_type": "GOOGLE_MAPS_DOMAIN_VALIDATION",
                            "query_used": f"GET {maps_web_clean}",
                            "source_url": bu,
                            "finding": f"Bio-link profile contains official website '{bu}'.",
                            "verification_result": "CONFIRMED_ACTIVE_WEBSITE"
                        })
                        return "WEBSITE_FOUND", bu, social_links, discovered_email, evidence_list

            parsed_maps_domain = urlparse(maps_web_clean).netloc.lower()

            if is_social_domain(maps_web_clean):
                evidence_list.append({
                    "evidence_type": "GOOGLE_MAPS_FIELD_ANALYSIS",
                    "query_used": "maps_details.website",
                    "source_url": maps_url or maps_web_clean,
                    "finding": f"Google Maps website field points to social profile: {maps_web_clean}. Checking web for standalone website.",
                    "verification_result": "CONFIRMED_SOCIAL"
                })
                extracted_soc = extract_social_links([maps_web_clean])
                for k, v in extracted_soc.items():
                    if v:
                        social_links[k] = v

            elif is_directory_domain(maps_web_clean, business_name=business_name):
                evidence_list.append({
                    "evidence_type": "GOOGLE_MAPS_FIELD_ANALYSIS",
                    "query_used": "maps_details.website",
                    "source_url": maps_url or maps_web_clean,
                    "finding": f"Google Maps website field points to directory listing ({parsed_maps_domain}) instead of independent domain.",
                    "verification_result": "UNCERTAIN"
                })
            else:
                is_active, title, page_text = await self._test_domain(maps_web_clean)
                if page_text:
                    discovered_email = extract_clean_email(page_text)
                    site_soc = extract_social_links(page_text)
                    for k, v in site_soc.items():
                        if v and not social_links[k]:
                            social_links[k] = v

                evidence_list.append({
                    "evidence_type": "GOOGLE_MAPS_DOMAIN_VALIDATION",
                    "query_used": f"GET {maps_web_clean}",
                    "source_url": maps_web_clean,
                    "finding": f"Google Maps profile lists active business website '{maps_web_clean}' (Title: '{title or 'Active Domain'}'). Confirmed official website.",
                    "verification_result": "CONFIRMED_ACTIVE_WEBSITE"
                })
                return "WEBSITE_FOUND", maps_web_clean, social_links, discovered_email, evidence_list
        else:
            if screen_confirmed_no_web:
                evidence_list.append({
                    "evidence_type": "GOOGLE_MAPS_OVERVIEW_SCREEN_INSPECTION",
                    "query_used": maps_url or f"{business_name} in {city}",
                    "source_url": maps_url,
                    "finding": "Google Maps Overview screen directly inspected via browser automation. Confirmed no website URL listed.",
                    "verification_result": "CONFIRMED_ABSENT"
                })
            elif discovery_source == "google_places":
                evidence_list.append({
                    "evidence_type": "GOOGLE_MAPS_FIELD_ANALYSIS",
                    "query_used": "places.websiteUri",
                    "source_url": maps_url,
                    "finding": "Google Maps / Places API reports no official website URI; verifying secondary signals.",
                    "verification_result": "CONFIRMED_ABSENT"
                })
            else:
                evidence_list.append({
                    "evidence_type": "GOOGLE_MAPS_FIELD_ANALYSIS",
                    "query_used": "maps_details.website",
                    "source_url": maps_url,
                    "finding": f"Profile website field is empty ({discovery_source}); running domain probes and web search verification.",
                    "verification_result": "UNCERTAIN"
                })

        # STEP 2: Concurrent Google Maps Overview Screen Inspection + Domain Probe + Clearbit Lookup
        screen_verified_no_web = screen_confirmed_no_web
        screen_responded = False
        if not screen_verified_no_web and maps_url and "/maps/search/" not in maps_url:
            screen_found_web, screen_verified_no_web, screen_responded = await self._inspect_gmaps_overview_screen(maps_url)
            if screen_found_web:
                evidence_list.append({
                    "evidence_type": "GOOGLE_MAPS_OVERVIEW_SCREEN_INSPECTION",
                    "query_used": maps_url,
                    "source_url": screen_found_web,
                    "finding": f"Entered Google Maps profile screen and detected Website section ({screen_found_web}). Filtered out.",
                    "verification_result": "CONFIRMED_ACTIVE_WEBSITE"
                })
                return "WEBSITE_FOUND", screen_found_web, social_links, discovered_email, evidence_list

        probed_url = await self._probe_business_domains(business_name, city, country_name, known_phone, category_name)
        if probed_url:
            evidence_list.append({
                "evidence_type": "DOMAIN_PROBE_MATCH",
                "query_used": f"DNS/HTTP probe for {business_name}",
                "source_url": probed_url,
                "finding": f"Domain probe confirmed active official business website: '{probed_url}'.",
                "verification_result": "CONFIRMED_ACTIVE_WEBSITE"
            })
            return "WEBSITE_FOUND", probed_url, social_links, discovered_email, evidence_list

        # STEP 3: Independent multi-engine search query for business + city
        search_query = f'"{business_name}" "{city}"'
        search_ok, search_results = await self._perform_web_search(business_name, city, country_name, known_phone)

        candidate_domains = []
        for res in search_results:
            url = res.get("url", "")
            title = res.get("title", "")
            snippet = res.get("snippet", "")
            if not url:
                continue

            if is_social_domain(url):
                soc_match = extract_social_links([url])
                for k, v in soc_match.items():
                    if v and not social_links[k]:
                        social_links[k] = v
                if not discovered_email:
                    discovered_email = extract_clean_email(snippet)
                continue

            if is_directory_domain(url, business_name=business_name):
                if not discovered_email:
                    discovered_email = extract_clean_email(snippet)
                continue

            domain = _extract_host(url)
            candidate_domains.append((url, domain, title, snippet))

        # STEP 4: Validate candidate independent domains with tokenized brand matching
        if candidate_domains:
            for cand_url, cand_dom, cand_title, cand_snippet in candidate_domains[:5]:
                if self._result_matches_business(business_name, city, cand_url, cand_title, cand_snippet):
                    is_active, live_title, body = await self._test_domain(cand_url)
                    if is_active:
                        evidence_list.append({
                            "evidence_type": "SEARCH_ENGINE_MATCH",
                            "query_used": search_query,
                            "source_url": cand_url,
                            "finding": f"Independent search revealed active official website '{cand_dom}' (Title: '{live_title}').",
                            "verification_result": "CONFIRMED_ACTIVE_WEBSITE"
                        })
                        if body and not discovered_email:
                            discovered_email = extract_clean_email(body)
                        return "WEBSITE_FOUND", cand_url, social_links, discovered_email, evidence_list

        # STEP 5: Flag UNCERTAIN when Google Maps Overview screen contradicts no-website absence,
        # when non-Places search failed, or when non-Google source was used without Maps confirmation.
        needs_google_verification = discovery_source not in ("google_places", "google_maps_playwright")
        if (
            (screen_responded and not screen_verified_no_web)
            or (not screen_verified_no_web and discovery_source != "google_places" and not search_ok)
            or (needs_google_verification and not screen_verified_no_web)
        ):
            evidence_list.append({
                "evidence_type": "VERIFICATION_VERDICT",
                "query_used": search_query,
                "source_url": maps_url,
                "finding": f"Could not conclusively verify absence of website for '{business_name}' ({discovery_source}). Flagged as UNCERTAIN.",
                "verification_result": "UNCERTAIN"
            })
            return "UNCERTAIN", None, social_links, discovered_email, evidence_list

        # STEP 6: Confirmed no independent website across Maps, domain probe, and search
        has_social_presence = any(social_links.values())

        if has_social_presence:
            evidence_list.append({
                "evidence_type": "MULTI_SIGNAL_ABSENCE_CONFIRMATION",
                "query_used": search_query,
                "source_url": social_links["facebook_url"] or social_links["instagram_url"],
                "finding": "Google Maps, domain probes, and web search confirmed no standalone website. Business operates exclusively via social media profiles.",
                "verification_result": "CONFIRMED_SOCIAL"
            })
            return "SOCIAL_MEDIA_ONLY", None, social_links, discovered_email, evidence_list
        else:
            evidence_list.append({
                "evidence_type": "MULTI_SIGNAL_ABSENCE_CONFIRMATION",
                "query_used": search_query,
                "source_url": maps_url,
                "finding": f"Google Maps, domain probes, and web search confirmed: No official website exists for '{business_name}' in {city}.",
                "verification_result": "CONFIRMED_ABSENT"
            })
            return "NO_WEBSITE", None, social_links, discovered_email, evidence_list

    def _result_matches_business(self, business_name: str, city: str, url: str, title: str, snippet: str) -> bool:
        host = _extract_host(url)
        if not host or is_social_domain(url) or is_directory_domain(url, business_name=business_name):
            return False
        tokens = _tokenize_business(business_name, city)
        brand = tokens["brand"] or tokens["all"]
        host_alpha = re.sub(r"[^a-z0-9]", "", host)
        hay = f"{title} {snippet}".lower()
        city_l = (city or "").lower().strip()

        brand_in_dom = sum(1 for bw in brand if len(bw) >= 4 and bw in host_alpha)
        all_in_dom = sum(1 for aw in tokens["all"] if len(aw) >= 3 and aw in host_alpha)
        brand_in_text = sum(1 for bw in brand if len(bw) >= 4 and bw in hay)

        if all_in_dom >= 2:
            return True
        if brand_in_dom >= 1 and (brand_in_text >= 1 or (city_l and city_l in hay)):
            return True
        return False

    async def _unwrap_shortener_or_bio(self, url: str) -> Tuple[Optional[str], List[str]]:
        bio_urls: List[str] = []
        try:
            async with httpx.AsyncClient(headers=HEADERS, timeout=5.0, follow_redirects=True, verify=False) as client:
                resp = await client.get(url)
                final_url = str(resp.url)
                if resp.text:
                    for m in re.findall(r'href="(https?://[^"]+)"', resp.text[:50000], re.IGNORECASE):
                        bio_urls.append(m)
                return final_url, bio_urls
        except Exception:
            return None, bio_urls

    def _clearbit_matches_business(
        self,
        business_name: str,
        city: str,
        category_name: str,
        cb_name: str,
        cb_domain: str
    ) -> bool:
        host = _extract_host(cb_domain)
        if not host or is_social_domain(host) or is_directory_domain(host, business_name=business_name):
            return False
        tokens = _tokenize_business(business_name, city)
        brand = tokens["brand"]
        all_words = tokens["all"]
        if not all_words:
            return False

        cb_clean = f"{cb_name} {host}".lower()
        cat_words = [w for w in re.sub(r"[^a-z0-9\s]", " ", (category_name or "").lower()).split() if len(w) >= 4]
        all_hits = sum(1 for aw in all_words if len(aw) >= 4 and aw in cb_clean)
        brand_hits = sum(1 for bw in brand if len(bw) >= 4 and bw in cb_clean)
        niche_or_city = bool(city and city.lower() in cb_clean) or any(
            len(cw[:5]) >= 4 and cw[:5] in cb_clean for cw in cat_words
        )
        if len(all_words) >= 2 and all_hits >= 2 and (brand_hits >= 1 or niche_or_city):
            return True
        if len(brand) == 1 and len(brand[0]) >= 5 and brand_hits == 1 and niche_or_city:
            return True
        return False

    async def _probe_business_domains(
        self,
        business_name: str,
        city: str,
        country_name: str,
        known_phone: Optional[str],
        category_name: str = ""
    ) -> Optional[str]:
        tokens = _tokenize_business(business_name, city)
        words = tokens["all"]
        if not words:
            return None

        stem_map = {
            "plumbers": ["plumber", "plumbing"],
            "plumbing": ["plumber"],
            "roofers": ["roofer", "roofing"],
            "roofing": ["roofer"],
            "cleaners": ["cleaner", "cleaning"],
            "cleaning": ["cleaner"],
            "builders": ["builder", "building"],
            "contractors": ["contractor", "contracting"],
            "painters": ["painter", "painting"],
            "landscapers": ["landscaper", "landscaping"],
            "mechanics": ["mechanic", "auto"],
            "dentists": ["dentist", "dental"],
        }

        slugs = ["".join(words), "-".join(words)]
        if len(words) >= 2:
            slugs.extend([words[0] + words[1], f"{words[0]}-{words[1]}", words[0] + words[-1], f"{words[0]}-{words[-1]}"])
        if len(words) >= 3:
            slugs.extend([words[0] + words[1] + words[2], words[0] + words[2], f"{words[0]}-{words[2]}"])
        for idx, w in enumerate(words):
            for alt in stem_map.get(w, []):
                alt_words = list(words)
                alt_words[idx] = alt
                slugs.append("".join(alt_words))
                if len(alt_words) >= 3:
                    slugs.append(alt_words[0] + alt_words[1] + alt)
                if idx > 0:
                    slugs.append(words[0] + alt)
        clean_city = re.sub(r"[^a-z0-9]", "", (city or "").lower())
        if tokens["brand"] and len(clean_city) >= 3 and len(tokens["brand"][0]) >= 4:
            slugs.append(tokens["brand"][0] + clean_city)

        min_len = 4 if len(words) == 1 else 6
        unique_slugs = []
        for sl in slugs:
            if min_len <= len(sl) <= 45 and sl not in unique_slugs:
                unique_slugs.append(sl)

        tlds = ["com", "net", "org", "co"]
        cn_l = (country_name or "").lower()
        if "kingdom" in cn_l or cn_l == "uk":
            tlds.insert(1, "co.uk")
        elif "australia" in cn_l:
            tlds.insert(1, "com.au")
        elif "germany" in cn_l:
            tlds.insert(0, "de")
        elif "emirates" in cn_l or "uae" in cn_l:
            tlds.insert(0, "ae")

        candidates = []
        for sl in unique_slugs[:5]:
            for tld in tlds[:4]:
                candidates.append((f"{sl}.{tld}", sl))
                if len(candidates) >= 12:
                    break
            if len(candidates) >= 12:
                break

        if not candidates:
            return None

        phone_digits = re.sub(r"\D", "", known_phone or "")[-7:]
        has_distinct_brand = bool(tokens["brand"])
        brand_words = tokens["brand"] or words
        city_l = (city or "").lower().strip()
        parked_markers = (
            "this domain is for sale", "buy this domain", "domain is for sale",
            "hugedomains.com", "dan.com", "afternic.com", "sedoparking",
            "parkingcrew", "bodis.com", "expired domain", "website coming soon"
        )

        async def _check_clearbit(client: httpx.AsyncClient) -> Optional[str]:
            try:
                cb_q = re.sub(r"\b(llc|inc|ltd|gmbh|co|corp|company)\b", "", business_name, flags=re.IGNORECASE).strip()
                r = await client.get("https://autocomplete.clearbit.com/v1/companies/suggest", params={"query": cb_q})
                if r.status_code == 200:
                    for item in r.json():
                        if self._clearbit_matches_business(business_name, city, category_name, item.get("name", ""), item.get("domain", "")):
                            return f"https://{item['domain'].lstrip('/')}"
            except Exception:
                return None
            return None

        cat_tokens = [w for w in re.sub(r"[^a-z0-9\s]", " ", (category_name or "").lower()).split() if len(w) >= 4]
        niche_stems = [w[:5] for w in cat_tokens if w[:5] not in ("compa", "servi", "agenc", "studi", "shops", "clini")]
        if "dental" in (category_name or "").lower() or "clinic" in (category_name or business_name).lower():
            niche_stems.extend(["dental", "medic", "health", "patient", "doctor"])

        async def _check_one(client: httpx.AsyncClient, dom: str, sl: str) -> Optional[str]:
            try:
                resp = await client.get(f"https://{dom}")
                eff = str(resp.url)
                if is_social_domain(eff) or is_directory_domain(eff, business_name=business_name):
                    return None
                lower = resp.text[:48000].lower() if resp.text else ""
                if any(pm in lower for pm in parked_markers):
                    return None
                if 200 <= resp.status_code < 400:
                    body_digits = re.sub(r"\D", "", lower)
                    phone_hit = len(phone_digits) == 7 and phone_digits in body_digits
                    brand_hits = sum(1 for bw in brand_words if len(bw) >= 4 and bw in lower)
                    niche_hit = (not niche_stems) or any(ns in lower for ns in niche_stems)
                    city_hit = bool(city_l and len(city_l) >= 3 and city_l in lower)
                    if phone_hit or (has_distinct_brand and brand_hits >= 1 and city_hit and niche_hit):
                        return eff
                elif resp.status_code in (403, 503):
                    slug_alpha = re.sub(r"[^a-z0-9]", "", sl)
                    words_in_slug = sum(1 for aw in words if len(aw) >= 4 and aw in slug_alpha)
                    if words_in_slug >= 2 and len(slug_alpha) >= 11 and has_distinct_brand:
                        return eff
            except Exception:
                return None
            return None

        async with httpx.AsyncClient(headers=HEADERS, timeout=2.8, follow_redirects=True, verify=False) as client:
            results = await asyncio.gather(
                _check_clearbit(client),
                *[_check_one(client, d, s) for d, s in candidates],
                return_exceptions=True,
            )
            for hit in results:
                if isinstance(hit, str) and hit:
                    return hit
        return None

    async def _inspect_gmaps_overview_screen(self, maps_url: str) -> Tuple[Optional[str], bool, bool]:
        """
        Reads the Google Maps profile Overview panel and checks for either:
        - an existing Website section / external domain link (returns (url, False, True))
        - an explicit 'Add website' prompt with no external website section (returns (None, True, True))
        """
        try:
            async with httpx.AsyncClient(headers=HEADERS, timeout=4.5, follow_redirects=True) as client:
                resp = await client.get(f"https://r.jina.ai/{maps_url}")
                if resp.status_code != 200 or not resp.text or len(resp.text) < 400:
                    return None, False, False
                overview = re.split(r"\n##\s*(?:Photos|Review summary|Reviews)\b", resp.text, maxsplit=1, flags=re.IGNORECASE)[0]
                full_panel = any(k in overview for k in ("Directions", "Overview", "Suggest an edit"))
                has_add_web = bool(re.search(r"(?:Add website|Website hinzufügen|إضافة موقع إلكتروني)", overview, re.IGNORECASE))
                cleaned = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", overview)
                cleaned = re.sub(r"https?://(?:www\.|maps\.|lh\d\.|streetviewpixels-pa\.|gstatic\.)[^\s)\]]+", " ", cleaned, flags=re.IGNORECASE)
                for dom in re.findall(r"\b([a-z0-9](?:[a-z0-9-]{1,40}\.)+(?:com|net|org|edu|gov|co\.uk|uk|com\.au|de|ae|io|co|biz|info|site|pro))\b", cleaned, re.IGNORECASE):
                    dl = dom.lower()
                    if any(g in dl for g in ("google.", "gstatic.", "ggpht.", "streetviewpixels", "schema.org", "w3.org")):
                        continue
                    if is_social_domain(dl) or is_directory_domain(dl):
                        continue
                    return f"https://{dl}", False, True
                if full_panel and not has_add_web:
                    return maps_url, False, True
                return None, has_add_web, True
        except Exception:
            return None, False, False

    async def _test_domain(self, url: str) -> Tuple[bool, str, str]:
        """
        Test if a domain is actively registered, live and accessible via DNS and HTTP/HTTPS.
        Even if enterprise sites/CDNs (Cloudflare, Akamai) return 403 or challenge to headless bots,
        the presence of an active IP and response confirms an existing operational business website.
        """
        try:
            domain = urlparse(url).netloc.split(':')[0]
            if not domain:
                return False, "", ""

            # 1. DNS Resolution check
            try:
                socket.gethostbyname(domain)
            except Exception:
                return False, "", ""

            # 2. HTTP connectivity check
            async with httpx.AsyncClient(headers=HEADERS, timeout=self.timeout, follow_redirects=True, verify=False) as client:
                resp = await client.get(url)
                # Any standard HTTP response (including 403 from WAF/Cloudflare, 401, 301, 200) confirms a live domain
                if resp.status_code in [200, 201, 204, 301, 302, 307, 308, 401, 403, 405, 429, 503]:
                    soup = BeautifulSoup(resp.text[:50000], "html.parser")
                    title = soup.title.string.strip() if soup.title and soup.title.string else f"HTTP {resp.status_code}"
                    return True, title, resp.text[:100000]
        except Exception:
            # If DNS resolved successfully, the domain is registered and pointed to nameservers
            return True, "Domain Active (DNS Verified)", ""
        return False, "", ""

    async def _perform_web_search(
        self,
        business_name: str,
        city: str,
        country_name: str,
        known_phone: Optional[str] = None
    ) -> Tuple[bool, List[Dict[str, str]]]:
        """
        Execute multi-engine web search using Gemini Google Search Grounding (if configured),
        Yahoo Search, and DuckDuckGo Lite fallback.
        """
        results: List[Dict[str, str]] = []
        search_ok = False
        query = f"{business_name} {city}".strip()

        try:
            async with httpx.AsyncClient(headers=HEADERS, timeout=self.timeout, follow_redirects=True) as client:
                # 1. Gemini Google Search Grounding (if key is present)
                gemini_key = (settings.GEMINI_API_KEY or "").strip()
                if gemini_key:
                    try:
                        prompt = (
                            f'Find the official website URL (if one exists) for "{business_name}" in {city}, {country_name}'
                            + (f" (phone {known_phone})" if known_phone else "")
                            + ". Reply concisely with the official URL or NONE."
                        )
                        gr = await client.post(
                            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={quote_plus(gemini_key)}",
                            json={
                                "contents": [{"parts": [{"text": prompt}]}],
                                "tools": [{"google_search": {}}],
                                "generationConfig": {"temperature": 0.0, "maxOutputTokens": 256},
                            },
                            timeout=6.0,
                        )
                        if gr.status_code == 200:
                            gd = gr.json()
                            cands = gd.get("candidates") or []
                            if cands:
                                gm = cands[0].get("groundingMetadata") or {}
                                chunks = gm.get("groundingChunks") or []
                                gtext = ((cands[0].get("content") or {}).get("parts") or [{}])[0].get("text") or ""
                                if chunks or gtext:
                                    search_ok = True
                                for ck in chunks:
                                    wt = ((ck.get("web") or {}).get("title") or "").strip()
                                    wu = ((ck.get("web") or {}).get("uri") or "").strip()
                                    if wt and re.match(r"^[a-z0-9.-]+\.[a-z]{2,}$", wt, re.IGNORECASE):
                                        results.append({"url": f"https://{wt}", "title": wt, "snippet": ""})
                                    elif wu and "vertexaisearch.cloud.google.com" not in wu:
                                        results.append({"url": wu, "title": wt, "snippet": ""})
                                for u in re.findall(r"https?://[^\s\"'<>)\]]+", gtext, re.IGNORECASE):
                                    results.append({"url": u.rstrip(".,;:"), "title": gtext[:120], "snippet": gtext[:200]})
                    except Exception:
                        pass

                # 2. Yahoo Search
                if not results:
                    try:
                        yr = await client.get(
                            "https://search.yahoo.com/search",
                            params={"p": query},
                            timeout=6.0,
                        )
                        if yr.status_code == 200 and len(yr.text) > 5000:
                            ysoup = BeautifulSoup(yr.text, "html.parser")
                            yahoo_cnt = 0
                            for a in ysoup.select("div.algo a, h3.title a, .compTitle a"):
                                href = a.get("href", "")
                                m = re.search(r"/RU=([^/]+)/", href)
                                real = unquote(m.group(1)) if m else href
                                if real.startswith("http") and "yahoo.com" not in real:
                                    results.append({"url": real, "title": a.get_text(" ", strip=True), "snippet": ""})
                                    yahoo_cnt += 1
                                if yahoo_cnt >= 10:
                                    break
                            if yahoo_cnt > 0:
                                search_ok = True
                    except Exception:
                        pass

                # 3. DuckDuckGo Lite fallback
                if not search_ok:
                    try:
                        resp = await client.post(
                            "https://lite.duckduckgo.com/lite/",
                            data={"q": f'"{business_name}" "{city}"'},
                            headers={**HEADERS, "Content-Type": "application/x-www-form-urlencoded"},
                            timeout=6.0,
                        )
                        if resp.status_code == 200:
                            soup = BeautifulSoup(resp.text, "html.parser")
                            links = soup.select("a.result-link")
                            snippets = soup.select("td.result-snippet")
                            if links:
                                search_ok = True
                            for i in range(min(len(links), 8)):
                                raw_href = links[i].get("href", "")
                                actual_url = raw_href
                                if "uddg=" in raw_href:
                                    try:
                                        actual_url = unquote(raw_href.split("uddg=")[1].split("&")[0])
                                    except Exception:
                                        actual_url = raw_href
                                if actual_url and actual_url.startswith("http"):
                                    snip_text = snippets[i].get_text(strip=True) if i < len(snippets) else ""
                                    results.append({
                                        "url": actual_url,
                                        "title": links[i].get_text(strip=True),
                                        "snippet": snip_text,
                                    })
                    except Exception:
                        pass
        except Exception:
            pass
        return search_ok, results

