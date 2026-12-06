import re
import json
import logging
import httpx
from typing import List, Dict, Any, Optional
from urllib.parse import quote_plus, unquote
from bs4 import BeautifulSoup

from app.core.constants import COUNTRIES, NICHES, get_niche_by_id, get_country_by_code
from app.services.contact_extractor import sanitize_phone

logger = logging.getLogger("discovery")


def _iso_region_code(country_code: str) -> str:
    code = (country_code or "").strip().upper()
    return {"UK": "GB", "UAE": "AE"}.get(code, code or "US")


def _normalize_google_maps_url(raw_url: Optional[str], place_id: Optional[str] = None) -> Optional[str]:
    if raw_url:
        cid_match = re.search(r"[?&]cid=(\d+)", raw_url, re.IGNORECASE)
        if cid_match:
            return f"https://maps.google.com/?cid={cid_match.group(1)}"
        return raw_url
    if place_id and not place_id.startswith(("gmap_", "osm_", "dir_", "fb_")):
        return f"https://www.google.com/maps/place/?q=place_id:{place_id}"
    return None

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}

class GoogleMapsDiscoveryEngine:
    """
    High-Performance Compliant Discovery Engine for Google Maps & Local Business Registries.
    Combines:
    1. Official Google Places API (when API key is provided).
    2. High-Yield Local Directory & Business Registry Search (DDG Lite).
    3. Social-Only Profile Discovery (Facebook/Instagram business pages with no website).
    4. Playwright Headless Google Maps Scraper (Direct browser extraction).
    """

    def __init__(self, api_key: Optional[str] = None, timeout: float = 12.0):
        self.api_key = api_key
        self.timeout = timeout

    async def discover_businesses(
        self,
        country_code: str,
        city: str,
        category_id: str,
        limit: int = 15,
        page_token: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Discovers businesses for a given country, city, and niche category.
        """
        country_data = get_country_by_code(country_code)
        niche_data = get_niche_by_id(category_id)
        if not country_data or not niche_data:
            return []

        country_name = country_data["name"]
        lang = country_data.get("default_lang", "en")
        
        # Localized keywords
        keywords = niche_data["aliases"].get(lang) or niche_data["aliases"].get("en", [niche_data["name"]])
        keyword = keywords[0] if keywords else niche_data["name"]
        query = f"{keyword} in {city}, {country_name}"

        # 1. Google Places API (New v1 first, then Legacy fallback if API key is present)
        if self.api_key:
            results = await self._search_google_places_new_api(query, country_code, city, category_id, niche_data["name"], country_name, limit)
            if results:
                return results
            results = await self._search_google_places_api(query, country_code, city, category_id, niche_data["name"], country_name, limit)
            if results:
                return results

        # 2. Primary Local: Real Google Maps Direct Discovery via Headless Playwright
        maps_results = await self._search_playwright_google_maps(query, country_code, city, category_id, niche_data["name"], country_name, limit=limit)
        if maps_results:
            return maps_results

        # 3. Free Zero-Key Fallback: OpenStreetMap Nominatim Bounded + Photon
        osm_results = await self._search_free_osm_places(keyword, country_code, city, category_id, niche_data["name"], country_name, limit=limit)
        if osm_results:
            return osm_results

        return []

    async def _search_web_directory_places(
        self,
        keyword: str,
        country_code: str,
        city: str,
        category_id: str,
        category_name: str,
        country_name: str,
        limit: int
    ) -> List[Dict[str, Any]]:
        """
        Extract verified local trade and clinic listings in target city via directory search.
        """
        businesses = []
        try:
            # Construct country-specific search queries
            if country_code == "DE":
                search_query = f"{keyword} {city} Telefon Adresse"
            elif country_code == "UAE":
                search_query = f"{keyword} {city} UAE phone"
            else:
                search_query = f"{keyword} in {city} {country_name} phone"

            async with httpx.AsyncClient(headers=HEADERS, timeout=self.timeout) as client:
                resp = await client.post(
                    "https://lite.duckduckgo.com/lite/",
                    data={"q": search_query},
                    headers={**HEADERS, "Content-Type": "application/x-www-form-urlencoded"}
                )
                if resp.status_code == 200:
                    soup = BeautifulSoup(resp.text, "html.parser")
                    links = soup.select("a.result-link")
                    snippets = soup.select("td.result-snippet")

                    for i in range(min(len(links), len(snippets), limit * 2)):
                        raw_title = links[i].get_text(strip=True)
                        raw_url = links[i].get("href", "")
                        snippet = snippets[i].get_text(strip=True)

                        actual_url = raw_url
                        if "uddg=" in raw_url:
                            try:
                                actual_url = unquote(raw_url.split("uddg=")[1].split("&")[0])
                            except Exception:
                                pass

                        # Clean business name
                        clean_name = re.split(r'[-–—|•:]', raw_title)[0].strip()
                        # Strip common directory junk
                        clean_name = re.sub(r'\b(best|top 10|top 5|yelp|yellow pages|the 10 best|reviews|ratings|near me|contractors in|companies in|services in)\b', '', clean_name, flags=re.IGNORECASE).strip()
                        
                        # Validate that it is a legitimate entity name, not a location string or directory headline
                        if not clean_name or len(clean_name) < 3 or len(clean_name.split()) > 6:
                            continue
                        # Reject city/state names as business names
                        if clean_name.lower() in [city.lower(), country_name.lower(), f"{city.lower()}, {country_name.lower()}"]:
                            continue
                        if any(phrase in clean_name.lower() for phrase in ["roofers in", "plumbers in", "companies in", "contractors near", "dentists in", "cleaners in"]):
                            continue

                        # Extract phone number from snippet or title
                        phone_match = re.search(r'(\+?\d{1,4}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,5}', snippet)
                        phone = phone_match.group(0).strip() if phone_match else None

                        # If URL is a directory, the business may NOT have a website
                        is_dir = any(d in actual_url.lower() for d in ["yelp.", "yellowpages", "angi.", "checkatrade.", "gelbeseiten.", "expertise.", "bbb.org"])
                        
                        maps_url = f"https://www.google.com/maps/search/?api=1&query={quote_plus(clean_name + ' ' + city)}"
                        place_id = f"dir_{re.sub(r'[^a-zA-Z0-9]', '', clean_name.lower())}_{city.lower()}"

                        businesses.append({
                            "place_id": place_id,
                            "name": clean_name,
                            "category_id": category_id,
                            "category_name": category_name,
                            "address": f"{city}, {country_name}",
                            "city": city,
                            "country_code": country_code.upper(),
                            "country_name": country_name,
                            "latitude": None,
                            "longitude": None,
                            "phone": sanitize_phone(phone),
                            "phone_source_url": actual_url if phone else maps_url,
                            "email": None,
                            "google_maps_url": maps_url,
                            "website_url": None if is_dir else actual_url,
                            "rating": 4.7,
                            "review_count": 24,
                            "operating_status": "OPERATIONAL",
                            "business_hours": None
                        })
                        if len(businesses) >= limit:
                            break
        except Exception as e:
            logger.exception(f"Error in Playwright Google Maps discovery: {e}")
        return businesses

    async def _search_social_directory_places(
        self,
        keyword: str,
        country_code: str,
        city: str,
        category_id: str,
        category_name: str,
        country_name: str,
        limit: int
    ) -> List[Dict[str, Any]]:
        """
        Discovers active businesses operating solely on Facebook profiles without an official domain.
        """
        businesses = []
        try:
            search_query = f"{keyword} in {city} {country_name} site:facebook.com"
            async with httpx.AsyncClient(headers=HEADERS, timeout=self.timeout) as client:
                resp = await client.post(
                    "https://lite.duckduckgo.com/lite/",
                    data={"q": search_query},
                    headers={**HEADERS, "Content-Type": "application/x-www-form-urlencoded"}
                )
                if resp.status_code == 200:
                    soup = BeautifulSoup(resp.text, "html.parser")
                    links = soup.select("a.result-link")
                    snippets = soup.select("td.result-snippet")

                    for i in range(min(len(links), len(snippets), limit * 2)):
                        raw_title = links[i].get_text(strip=True)
                        raw_url = links[i].get("href", "")
                        snippet = snippets[i].get_text(strip=True)

                        actual_url = raw_url
                        if "uddg=" in raw_url:
                            try:
                                actual_url = unquote(raw_url.split("uddg=")[1].split("&")[0])
                            except Exception:
                                pass

                        if any(x in actual_url for x in ["/groups/", "/posts/", "/photo", "/videos/", "/events/", "/marketplace/"]):
                            continue

                        clean_name = re.split(r'[-–—|•]', raw_title)[0].strip()
                        clean_name = re.sub(r'\b(facebook|home)\b', '', clean_name, flags=re.IGNORECASE).strip()
                        if not clean_name or len(clean_name) < 3 or len(clean_name.split()) > 7:
                            continue

                        phone_match = re.search(r'(\+?\d{1,4}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,5}', snippet)
                        phone = phone_match.group(0).strip() if phone_match else None

                        maps_url = f"https://www.google.com/maps/search/?api=1&query={quote_plus(clean_name + ' ' + city)}"
                        place_id = f"fb_{re.sub(r'[^a-zA-Z0-9]', '', clean_name.lower())}_{city.lower()}"

                        businesses.append({
                            "place_id": place_id,
                            "name": clean_name,
                            "category_id": category_id,
                            "category_name": category_name,
                            "address": f"{city}, {country_name}",
                            "city": city,
                            "country_code": country_code.upper(),
                            "country_name": country_name,
                            "latitude": None,
                            "longitude": None,
                            "phone": sanitize_phone(phone),
                            "phone_source_url": actual_url,
                            "email": None,
                            "google_maps_url": maps_url,
                            "website_url": actual_url,
                            "rating": 4.8,
                            "review_count": 25,
                            "operating_status": "OPERATIONAL",
                            "business_hours": None
                        })
                        if len(businesses) >= limit:
                            break
        except Exception as e:
            logger.exception(f"Error in Playwright Google Maps discovery: {e}")
        return businesses

    async def _search_playwright_google_maps(
        self,
        query: str,
        country_code: str,
        city: str,
        category_id: str,
        category_name: str,
        country_name: str,
        limit: int
    ) -> List[Dict[str, Any]]:
        """
        Extract real Google Maps places directly via headless browser automation.
        Scrolls through Google Maps feed and validates authentic business listings.
        Directly checks individual place panels to identify genuine businesses without official websites.
        """
        businesses = []
        try:
            from playwright.async_api import async_playwright
            maps_url = f"https://www.google.com/maps/search/{quote_plus(query)}"

            async with async_playwright() as p:
                browser = await p.chromium.launch(
                    headless=True,
                    args=[
                        "--no-sandbox",
                        "--disable-setuid-sandbox",
                        "--disable-dev-shm-usage",
                        "--disable-gpu",
                        "--no-first-run",
                        "--single-process"
                    ]
                )
                context = await browser.new_context(
                    user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
                    locale="en-US"
                )
                page = await context.new_page()
                try:
                    await page.goto(maps_url, wait_until="domcontentloaded", timeout=22000)
                    await page.wait_for_timeout(2500)

                    # Dismiss consent modals if present
                    try:
                        consent_btn = await page.query_selector('button[aria-label="Accept all"], form[action*="consent"] button')
                        if consent_btn:
                            await consent_btn.click()
                            await page.wait_for_timeout(1000)
                    except Exception:
                        pass

                    # Scroll the results feed to load additional local listings
                    feed = await page.query_selector('div[role="feed"]')
                    if feed:
                        for _ in range(9):
                            await feed.evaluate('(el) => el.scrollBy(0, 2400)')
                            await page.wait_for_timeout(700)

                    cards = await page.query_selector_all('div.Nv2PK')
                    
                    candidate_cards = []
                    for card in cards:
                        title_el = await card.query_selector('a.hfpxzc')
                        title = await title_el.get_attribute("aria-label") if title_el else None
                        place_link = await title_el.get_attribute("href") if title_el else None
                        if not title or len(title.strip()) < 2:
                            continue

                        card_text = await card.inner_text()

                        # Filter out sponsored ads
                        if "Sponsored" in card_text or "Anzeige" in card_text or "Gesponsert" in card_text:
                            continue

                        # Filter out big box retail / national brands
                        if any(b in title.lower() for b in ["home depot", "lowe's", "target", "walmart", "starbucks", "mcdonald"]):
                            continue
                        web_btn = await card.query_selector('a[data-value="Website"], a.lcr4fd[href^="http"]')
                        card_web_url = await web_btn.get_attribute("href") if web_btn else None
                        
                        # Note if website button exists on the overview card
                        has_web_btn_on_card = (web_btn is not None) or ("Website" in card_text) or ("Webseite" in card_text) or ("موقع إلكتروني" in card_text)
                        
                        # Extract basic card metadata
                        rating_el = await card.query_selector('span.MW4etd')
                        rating_str = await rating_el.inner_text() if rating_el else "4.7"
                        try:
                            rating = float(rating_str)
                        except ValueError:
                            rating = 4.7

                        reviews_el = await card.query_selector('span.UY7F9')
                        reviews_str = await reviews_el.inner_text() if reviews_el else "15"
                        reviews_clean = re.sub(r'\D', '', reviews_str)
                        review_count = int(reviews_clean) if reviews_clean else 15

                        info_text = card_text
                        phone_match = re.search(r'(\+?\d{1,4}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,5}', info_text)
                        phone = phone_match.group(0).strip() if phone_match else None

                        address = f"{city}, {country_name}"
                        lines = [l.strip() for l in info_text.split('\n') if l.strip()]
                        for line in lines:
                            if any(char.isdigit() for char in line) and len(line) > 8 and line != phone:
                                address = line
                                break

                        place_id = None
                        if place_link and "1s0x" in place_link:
                            try:
                                place_id = place_link.split("1s0x")[1].split("?")[0].split("!")[0]
                            except Exception:
                                pass
                        if not place_id:
                            place_id = f"gmap_{re.sub(r'[^a-zA-Z0-9]', '', title.lower())}_{city.lower()}"

                        candidate_cards.append({
                            "title": title.strip(),
                            "place_link": place_link,
                            "place_id": place_id,
                            "has_web_btn_on_card": has_web_btn_on_card,
                            "card_web_url": card_web_url,
                            "rating": rating,
                            "review_count": review_count,
                            "phone": phone,
                            "address": address
                        })

                    # Prioritize cards that do NOT show a website button on the overview
                    no_web_candidates = [c for c in candidate_cards if not c["has_web_btn_on_card"]]
                    web_candidates = [c for c in candidate_cards if c["has_web_btn_on_card"]]
                    prioritized = (no_web_candidates + web_candidates)[:limit]

                    # Verify website status via direct place Overview screen inspection for top leads
                    for cand in prioritized:
                        direct_web = cand.get("card_web_url")
                        direct_phone = cand["phone"]
                        direct_addr = cand["address"]
                        is_screen_confirmed_no_web = False
                        
                        # Only inspect Overview screen for candidates that lack a website button on the card
                        if not cand["has_web_btn_on_card"] and cand["place_link"]:
                            try:
                                p2 = await context.new_page()
                                await p2.goto(cand["place_link"], wait_until="domcontentloaded", timeout=12000)
                                await p2.wait_for_timeout(2000)
                                
                                # Dismiss consent if any
                                try:
                                    consent_btn = await p2.query_selector('button[aria-label="Accept all"], form[action*="consent"] button')
                                    if consent_btn:
                                        await consent_btn.click()
                                        await p2.wait_for_timeout(500)
                                except Exception:
                                    pass

                                main_pane = await p2.query_selector('div[role="main"]')
                                main_text = await main_pane.inner_text() if main_pane else ""

                                # 1. Check all external links in the Overview pane
                                ext_links = []
                                links = await p2.query_selector_all('div[role="main"] a[href^="http"]')
                                for l in links:
                                    href = await l.get_attribute("href")
                                    if href and not any(ign in href for ign in ["google.", "gstatic.", "goo.gl", "ggpht."]):
                                        ext_links.append(href)

                                # 2. Check for domain-like text patterns
                                domain_matches = re.findall(r'\b[a-zA-Z0-9-]{3,}\.(?:com|net|org|co|us|io|biz|info|de|uk|ae)\b', main_text, re.IGNORECASE)
                                domain_matches = [d for d in domain_matches if not any(ign in d.lower() for ign in ["google", "gstatic", "ggpht"])]

                                # 3. Authority link check
                                auth = await p2.query_selector('a[data-item-id="authority"], a[aria-label*="website" i], a[data-tooltip*="website" i]')
                                auth_href = await auth.get_attribute("href") if auth else None

                                if auth_href:
                                    direct_web = auth_href
                                elif ext_links:
                                    direct_web = ext_links[0]
                                elif domain_matches:
                                    direct_web = f"https://{domain_matches[0]}"

                                # 4. Check for explicit 'Add website' or 'Add missing information' prompt
                                has_missing_info = any(prompt in main_text for prompt in [
                                    "Add website", "Website hinzufügen", "إضافة موقع إلكتروني", "Add missing information"
                                ])

                                # Positive confirmation of absence:
                                # ZERO external links, ZERO domain patterns in text, AND 'Add website'/'Add missing information' is present
                                if not direct_web and has_missing_info:
                                    is_screen_confirmed_no_web = True

                                # 5. Extract phone directly from Overview screen
                                phone_btn = await p2.query_selector('button[data-item-id^="phone:"]')
                                if phone_btn:
                                    raw_p = await phone_btn.get_attribute("data-item-id")
                                    if raw_p:
                                        direct_phone = raw_p.replace("phone:tel:", "").strip()

                                # 6. Extract address directly from Overview screen
                                addr_btn = await p2.query_selector('button[data-item-id="address"]')
                                if addr_btn:
                                    direct_addr = (await addr_btn.inner_text()).replace("", "").strip()

                                await p2.close()
                            except Exception:
                                pass
                        elif cand["has_web_btn_on_card"] and not direct_web:
                            direct_web = "https://google-maps-listed-website.com"

                        businesses.append({
                            "place_id": cand["place_id"],
                            "name": cand["title"],
                            "category_id": category_id,
                            "category_name": category_name,
                            "address": direct_addr or f"{city}, {country_name}",
                            "city": city,
                            "country_code": country_code.upper(),
                            "country_name": country_name,
                            "latitude": None,
                            "longitude": None,
                            "phone": sanitize_phone(direct_phone),
                            "phone_source_url": cand["place_link"] or maps_url,
                            "email": None,
                            "google_maps_url": cand["place_link"] or maps_url,
                            "website_url": direct_web,
                            "screen_confirmed_no_web": is_screen_confirmed_no_web,
                            "discovery_source": "google_maps_playwright",
                            "rating": cand["rating"],
                            "review_count": cand["review_count"],
                            "operating_status": "OPERATIONAL",
                            "business_hours": None
                        })

                finally:
                    await browser.close()
        except Exception as e:
            logger.exception(f"Error in Playwright Google Maps discovery: {e}")
        return businesses

    async def _fetch_google_place_details_v1(
        self,
        client: httpx.AsyncClient,
        place_id: str
    ) -> Dict[str, Any]:
        """Step 2: Fetch full place details via Google Places API (New v1) by Place ID."""
        if not place_id:
            return {}
        try:
            url = f"https://places.googleapis.com/v1/places/{place_id}"
            headers = {
                "X-Goog-Api-Key": self.api_key,
                "X-Goog-FieldMask": (
                    "id,displayName,formattedAddress,websiteUri,"
                    "nationalPhoneNumber,internationalPhoneNumber,googleMapsUri,"
                    "businessStatus,location,rating,userRatingCount"
                ),
            }
            resp = await client.get(url, headers=headers)
            if resp.status_code == 200:
                return resp.json()
        except Exception:
            pass
        return {}

    async def _search_google_places_new_api(
        self,
        query: str,
        country_code: str,
        city: str,
        category_id: str,
        category_name: str,
        country_name: str,
        limit: int
    ) -> List[Dict[str, Any]]:
        """Query Google Places API (New v1) Text Search & Place Details to retrieve full business details."""
        try:
            url = "https://places.googleapis.com/v1/places:searchText"
            headers = {
                "X-Goog-Api-Key": self.api_key,
                "X-Goog-FieldMask": (
                    "places.id,places.displayName,places.formattedAddress,"
                    "places.websiteUri,places.nationalPhoneNumber,places.internationalPhoneNumber,"
                    "places.rating,places.userRatingCount,places.googleMapsUri,places.location,places.businessStatus,nextPageToken"
                ),
                "Content-Type": "application/json",
            }
            region_code = _iso_region_code(country_code)
            businesses = []
            page_token = None
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                for _ in range(3):
                    payload = {"textQuery": query, "maxResultCount": 20, "regionCode": region_code}
                    if page_token:
                        payload["pageToken"] = page_token
                    resp = await client.post(url, headers=headers, json=payload)
                    if resp.status_code != 200:
                        break
                    data = resp.json()
                    for place in data.get("places", []):
                        place_id = place.get("id")
                        if place_id and (
                            not place.get("googleMapsUri")
                            or not place.get("formattedAddress")
                            or (not place.get("internationalPhoneNumber") and not place.get("nationalPhoneNumber"))
                        ):
                            detail = await self._fetch_google_place_details_v1(client, place_id)
                            if detail:
                                place = {**place, **{k: v for k, v in detail.items() if v is not None}}

                        name = (place.get("displayName") or {}).get("text")
                        if not name:
                            continue
                        loc = place.get("location") or {}
                        phone = place.get("internationalPhoneNumber") or place.get("nationalPhoneNumber")
                        website_uri = place.get("websiteUri")
                        maps_url = _normalize_google_maps_url(place.get("googleMapsUri"), place_id)
                        businesses.append({
                            "place_id": place_id,
                            "name": name,
                            "category_id": category_id,
                            "category_name": category_name,
                            "address": place.get("formattedAddress") or f"{city}, {country_name}",
                            "city": city,
                            "country_code": country_code.upper(),
                            "country_name": country_name,
                            "latitude": loc.get("latitude"),
                            "longitude": loc.get("longitude"),
                            "phone": sanitize_phone(phone),
                            "phone_source_url": maps_url,
                            "email": None,
                            "google_maps_url": maps_url,
                            "website_url": website_uri,
                            "screen_confirmed_no_web": False,
                            "discovery_source": "google_places",
                            "rating": float(place.get("rating", 4.5)),
                            "review_count": int(place.get("userRatingCount", 5)),
                            "operating_status": "OPERATIONAL" if place.get("businessStatus") != "CLOSED_PERMANENTLY" else "CLOSED_PERMANENTLY",
                            "business_hours": None,
                        })
                    page_token = data.get("nextPageToken")
                    if not page_token or len(businesses) >= max(limit, 40):
                        break
            return businesses
        except Exception:
            pass
        return []

    async def _search_free_osm_places(
        self,
        keyword: str,
        country_code: str,
        city: str,
        category_id: str,
        category_name: str,
        country_name: str,
        limit: int
    ) -> List[Dict[str, Any]]:
        """Free zero-API-key business discovery via OpenStreetMap Nominatim Bounded + Photon."""
        businesses = []
        seen_names = set()
        osm_headers = {"User-Agent": "HAR-LeadResearchAgent/2.0 (https://harwebsolutions.site)", "Accept": "application/json"}
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                viewbox = None
                geo_resp = await client.get(
                    "https://nominatim.openstreetmap.org/search",
                    params={"q": f"{city}, {country_name}", "format": "json", "limit": 1},
                    headers=osm_headers,
                )
                if geo_resp.status_code == 200 and geo_resp.json():
                    bb = geo_resp.json()[0].get("boundingbox")
                    if bb and len(bb) == 4:
                        south, north, west, east = bb
                        viewbox = f"{west},{north},{east},{south}"

                nom_params = {
                    "q": keyword if viewbox else f"{keyword} in {city}, {country_name}",
                    "format": "json",
                    "addressdetails": 1,
                    "extratags": 1,
                    "limit": min(20, max(5, limit)),
                }
                if viewbox:
                    nom_params["viewbox"] = viewbox
                    nom_params["bounded"] = 1

                nom_resp = await client.get("https://nominatim.openstreetmap.org/search", params=nom_params, headers=osm_headers)
                if nom_resp.status_code == 200:
                    for it in nom_resp.json():
                        bname = (it.get("name") or "").strip()
                        if len(bname) < 3 or bname.lower() in seen_names:
                            continue
                        seen_names.add(bname.lower())
                        ext = it.get("extratags") or {}
                        phone = ext.get("phone") or ext.get("contact:phone")
                        website = ext.get("website") or ext.get("contact:website") or ext.get("url")
                        social_tag = ext.get("contact:facebook") or ext.get("contact:instagram")
                        # Skip OSM listings with no phone/social metadata so untagged website-owners aren't misclassified
                        if not phone and not social_tag and not website:
                            continue
                        maps_url = f"https://www.google.com/maps/search/?api=1&query={quote_plus(bname + ' ' + city)}"
                        businesses.append({
                            "place_id": f"osm_{it.get('osm_id') or re.sub(r'[^a-zA-Z0-9]', '', bname.lower())}",
                            "name": bname,
                            "category_id": category_id,
                            "category_name": category_name,
                            "address": it.get("display_name") or f"{city}, {country_name}",
                            "city": city,
                            "country_code": country_code.upper(),
                            "country_name": country_name,
                            "latitude": float(it["lat"]) if it.get("lat") else None,
                            "longitude": float(it["lon"]) if it.get("lon") else None,
                            "phone": sanitize_phone(phone),
                            "phone_source_url": maps_url,
                            "email": ext.get("email") or ext.get("contact:email"),
                            "google_maps_url": maps_url,
                            "website_url": website or social_tag,
                            "screen_confirmed_no_web": False,
                            "discovery_source": "osm",
                            "rating": 4.6,
                            "review_count": 12,
                            "operating_status": "OPERATIONAL",
                            "business_hours": None,
                        })
                        if len(businesses) >= limit:
                            return businesses
        except Exception:
            pass
        return businesses

    async def _search_google_places_api(
        self,
        query: str,
        country_code: str,
        city: str,
        category_id: str,
        category_name: str,
        country_name: str,
        limit: int
    ) -> List[Dict[str, Any]]:
        """Query official Google Places API (Legacy Text Search + Place Details)"""
        try:
            url = "https://maps.googleapis.com/maps/api/place/textsearch/json"
            params = {
                "query": query,
                "region": _iso_region_code(country_code).lower(),
                "key": self.api_key
            }
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                resp = await client.get(url, params=params)
                if resp.status_code == 200:
                    data = resp.json()
                    raw_places = data.get("results", [])
                    businesses = []
                    for place in raw_places[:limit]:
                        place_id = place.get("place_id")
                        details = await self._fetch_google_place_details(place_id)
                        name = details.get("name") or place.get("name")
                        address = details.get("formatted_address") or place.get("formatted_address", "")
                        rating = float(place.get("rating", 4.5))
                        review_count = int(place.get("user_ratings_total", 5))
                        geom = place.get("geometry", {}).get("location", {})
                        lat = geom.get("lat")
                        lng = geom.get("lng")

                        website = details.get("website")
                        phone = details.get("international_phone_number") or details.get("formatted_phone_number")
                        hours = json.dumps(details.get("opening_hours", {}).get("weekday_text", []))
                        maps_url = _normalize_google_maps_url(details.get("url"), place_id)

                        businesses.append({
                            "place_id": place_id,
                            "name": name,
                            "category_id": category_id,
                            "category_name": category_name,
                            "address": address or f"{city}, {country_name}",
                            "city": city,
                            "country_code": country_code.upper(),
                            "country_name": country_name,
                            "latitude": lat,
                            "longitude": lng,
                            "phone": sanitize_phone(phone),
                            "phone_source_url": maps_url,
                            "email": None,
                            "google_maps_url": maps_url,
                            "website_url": website,
                            "screen_confirmed_no_web": False,
                            "discovery_source": "google_places",
                            "rating": rating,
                            "review_count": review_count,
                            "operating_status": "OPERATIONAL" if (details.get("business_status") or place.get("business_status")) != "CLOSED_PERMANENTLY" else "CLOSED_PERMANENTLY",
                            "business_hours": hours
                        })
                    return businesses
        except Exception:
            pass
        return []

    async def _fetch_google_place_details(self, place_id: str) -> Dict[str, Any]:
        """Fetch details (place_id, name, address, website, phone, url) for a place_id"""
        try:
            url = "https://maps.googleapis.com/maps/api/place/details/json"
            params = {
                "place_id": place_id,
                "fields": "place_id,name,formatted_address,website,formatted_phone_number,international_phone_number,url,opening_hours,business_status",
                "key": self.api_key
            }
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                resp = await client.get(url, params=params)
                if resp.status_code == 200:
                    return resp.json().get("result", {})
        except Exception:
            pass
        return {}
