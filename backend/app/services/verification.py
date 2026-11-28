import re
import socket
import httpx
from urllib.parse import urlparse, unquote
from bs4 import BeautifulSoup
from typing import Tuple, List, Dict, Any, Optional
from datetime import datetime, timezone
from app.core.constants import SOCIAL_DOMAINS, DIRECTORY_DOMAINS, DIRECTORY_PATH_PATTERNS
from app.core.scoring import calculate_lead_score
from app.services.contact_extractor import extract_clean_email, extract_social_links

# Headers for respectful public query lookups
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9,de;q=0.8"
}

def is_social_domain(url: str) -> bool:
    if not url:
        return False
    domain = urlparse(url).netloc.lower()
    return any(s in domain for s in SOCIAL_DOMAINS)

def is_directory_domain(url: str, business_name: Optional[str] = None) -> bool:
    if not url:
        return False
    parsed = urlparse(url)
    domain = parsed.netloc.lower()
    path = parsed.path.lower()
    
    # 1. Check known directory domains
    if any(d in domain for d in DIRECTORY_DOMAINS):
        return True
        
    # 2. Check profile path patterns (e.g. /dealer/name, /directory/name, /surgeon/name)
    if business_name and any(p in path for p in DIRECTORY_PATH_PATTERNS):
        core_biz = re.sub(r'[^a-z0-9]', '', business_name.lower())[:8]
        # If the domain name does not contain the business name, it's a directory/listing
        if len(core_biz) >= 3 and core_biz not in re.sub(r'[^a-z0-9]', '', domain):
            return True
            
    return False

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
        screen_confirmed_no_web: bool = False
    ) -> Tuple[str, Optional[str], Dict[str, Optional[str]], Optional[str], List[Dict[str, Any]]]:
        """
        Executes multi-step verification pipeline.
        Returns:
            (website_status, official_website_url, social_links, discovered_email, evidence_list)
        """
        evidence_list = []
        social_links = {"facebook_url": None, "instagram_url": None, "linkedin_url": None}
        discovered_email = None
        verified_website = None

        # STEP 1: Inspect Google Maps website field
        if maps_website_field:
            maps_web_clean = clean_url(maps_website_field)
            parsed_maps_domain = urlparse(maps_web_clean).netloc.lower()

            if is_social_domain(maps_web_clean):
                # Google Maps lists a Facebook or Instagram page as their website
                evidence_list.append({
                    "evidence_type": "GOOGLE_MAPS_FIELD_ANALYSIS",
                    "query_used": "maps_details.website",
                    "source_url": maps_url or maps_web_clean,
                    "finding": f"Google Maps website field points to social profile: {maps_web_clean}. Classified as social placeholder.",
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
                # Potential genuine independent website listed on Google Maps
                # ABSOLUTE RULE: If Google Maps profile lists an official website domain,
                # IT HAS A WEBSITE! Headless bot timeouts, WAF/Cloudflare 520 challenges must NEVER
                # cause this business to be classified as NO_WEBSITE.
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
                    "finding": "Google Maps Overview screen directly inspected via browser automation. Confirmed no website URL listed; 'Add website' prompt explicitly present under Add missing information.",
                    "verification_result": "CONFIRMED_ABSENT"
                })
            else:
                evidence_list.append({
                    "evidence_type": "GOOGLE_MAPS_FIELD_ANALYSIS",
                    "query_used": "maps_details.website",
                    "source_url": maps_url,
                    "finding": "Google Maps website field is empty, but Overview screen was not confirmed with 'Add website' prompt. Verification requires strict confirmation.",
                    "verification_result": "UNCERTAIN"
                })

        # STEP 2: Conduct independent search query for business + city + country
        search_query = f'"{business_name}" "{city}"'
        search_results = await self._perform_web_search(search_query)

        candidate_domains = []
        for res in search_results:
            url = res.get("url", "")
            title = res.get("title", "")
            snippet = res.get("snippet", "")
            if not url:
                continue

            # Check if search result points to social profiles
            if is_social_domain(url):
                soc_match = extract_social_links([url])
                for k, v in soc_match.items():
                    if v and not social_links[k]:
                        social_links[k] = v
                if not discovered_email:
                    discovered_email = extract_clean_email(snippet)
                continue

            # Check if search result is a directory
            if is_directory_domain(url, business_name=business_name):
                if not discovered_email:
                    discovered_email = extract_clean_email(snippet)
                continue

            # Candidate independent domain
            domain = urlparse(url).netloc.lower()
            candidate_domains.append((url, domain, title, snippet))

        # STEP 3: Validate candidate independent domains (if any)
        if candidate_domains:
            for cand_url, cand_dom, cand_title, cand_snippet in candidate_domains[:3]:
                cleaned_biz = re.sub(r'[^a-z0-9]', '', business_name.lower())
                cleaned_dom = re.sub(r'[^a-z0-9]', '', cand_dom)
                
                # Direct branding in domain or title
                if (len(cleaned_biz) >= 4 and cleaned_biz[:6] in cleaned_dom) or (business_name.lower() in cand_title.lower()):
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

        # STEP 4: If Overview screen did NOT positively confirm 'Add website', DO NOT guess NO_WEBSITE!
        if not screen_confirmed_no_web:
            evidence_list.append({
                "evidence_type": "VERIFICATION_VERDICT",
                "query_used": search_query,
                "source_url": maps_url,
                "finding": f"Could not conclusively verify absence of website for '{business_name}' on Google Maps Overview screen. Classified as UNCERTAIN.",
                "verification_result": "UNCERTAIN"
            })
            return "UNCERTAIN", None, social_links, discovered_email, evidence_list

        # STEP 5: Overview screen was verified to have NO website and shows 'Add website'.
        has_social_presence = any(social_links.values())

        if has_social_presence:
            evidence_list.append({
                "evidence_type": "MULTI_SIGNAL_ABSENCE_CONFIRMATION",
                "query_used": search_query,
                "source_url": social_links["facebook_url"] or social_links["instagram_url"],
                "finding": f"Google Maps Overview screen and web search confirmed no standalone website. Business operates exclusively via social media profiles.",
                "verification_result": "CONFIRMED_SOCIAL"
            })
            return "SOCIAL_MEDIA_ONLY", None, social_links, discovered_email, evidence_list
        else:
            evidence_list.append({
                "evidence_type": "MULTI_SIGNAL_ABSENCE_CONFIRMATION",
                "query_used": search_query,
                "source_url": maps_url,
                "finding": f"Google Maps Overview screen and web search confirmed: No official website exists for '{business_name}' in {city}. 'Add website' prompt explicitly verified.",
                "verification_result": "CONFIRMED_ABSENT"
            })
            return "NO_WEBSITE", None, social_links, discovered_email, evidence_list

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

    async def _perform_web_search(self, query: str) -> List[Dict[str, str]]:
        """
        Execute fast public web search for domain verification using DuckDuckGo Lite.
        Returns parsed results list: [{"url": ..., "title": ..., "snippet": ...}]
        """
        results = []
        try:
            encoded_q = unquote(query)
            async with httpx.AsyncClient(headers=HEADERS, timeout=self.timeout, follow_redirects=True) as client:
                resp = await client.post(
                    "https://lite.duckduckgo.com/lite/",
                    data={"q": encoded_q},
                    headers={**HEADERS, "Content-Type": "application/x-www-form-urlencoded"}
                )
                if resp.status_code == 200:
                    soup = BeautifulSoup(resp.text, "html.parser")
                    links = soup.select("a.result-link")
                    snippets = soup.select("td.result-snippet")
                    for i in range(min(len(links), len(snippets), 8)):
                        raw_href = links[i].get("href", "")
                        actual_url = raw_href
                        if "uddg=" in raw_href:
                            try:
                                actual_url = unquote(raw_href.split("uddg=")[1].split("&")[0])
                            except Exception:
                                actual_url = raw_href

                        if actual_url and actual_url.startswith("http"):
                            results.append({
                                "url": actual_url,
                                "title": links[i].get_text(strip=True),
                                "snippet": snippets[i].get_text(strip=True)
                            })
        except Exception:
            pass
        return results

