import asyncio
import json
from datetime import datetime, timezone
from app.database import AsyncSessionLocal, init_db
from app.models import Business, VerificationEvidence, ResearchJob
from app.core.scoring import calculate_lead_score
from app.core.opportunity import generate_opportunity_dossier
from app.services.deduplication import normalize_name

def utcnow():
    return datetime.now(timezone.utc)

SAMPLE_PROSPECTS = [
    # ----------------- UNITED STATES (US) -----------------
    {
        "name": "Apex Elite Roofing & Repairs",
        "category_id": "roofing",
        "category_name": "Roofing Companies",
        "city": "Houston",
        "country_code": "US",
        "country_name": "United States",
        "address": "4820 Washington Ave, Houston, TX 77007",
        "phone": "+1 713-555-0142",
        "email": "inquiries@apexroofinghouston.com",
        "google_maps_url": "https://maps.google.com/?q=Apex+Elite+Roofing+Houston",
        "website_status": "NO_WEBSITE",
        "facebook_url": "https://facebook.com/ApexRoofingHoustonTX",
        "rating": 4.8,
        "review_count": 52,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Empty website field on Google Maps profile.", "UNCERTAIN"),
            ("SEARCH_ENGINE_MATCH", '"Apex Elite Roofing & Repairs" "Houston"', "No registered domain matching business entity in Texas corporate registry search.", "CONFIRMED_ABSENT"),
            ("MULTI_SIGNAL_ABSENCE_CONFIRMATION", "Multi-index negative confirmation", "Exhaustive cross-index verification confirms absence of standalone domain.", "CONFIRMED_ABSENT")
        ]
    },
    {
        "name": "Midwest Precision Plumbing",
        "category_id": "plumbing",
        "category_name": "Plumbing Companies",
        "city": "Chicago",
        "country_code": "US",
        "country_name": "United States",
        "address": "2140 W Fullerton Ave, Chicago, IL 60647",
        "phone": "+1 312-555-0891",
        "email": "dispatch@midwestprecisionplumbing.com",
        "google_maps_url": "https://maps.google.com/?q=Midwest+Precision+Plumbing+Chicago",
        "website_status": "SOCIAL_MEDIA_ONLY",
        "facebook_url": "https://facebook.com/MidwestPrecisionPlumbingChicago",
        "instagram_url": "https://instagram.com/midwest_plumbing_chicago",
        "rating": 4.9,
        "review_count": 68,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Website field points to Facebook page.", "CONFIRMED_SOCIAL"),
            ("SOCIAL_PROFILE_INSPECTION", "facebook.com/about", "Facebook bio indicates 'Call direct for booking - website coming soon'.", "CONFIRMED_SOCIAL")
        ]
    },
    {
        "name": "Biscayne Bay Dental Studio",
        "category_id": "dental",
        "category_name": "Dental Clinics",
        "city": "Miami",
        "country_code": "US",
        "country_name": "United States",
        "address": "1440 Biscayne Blvd, Miami, FL 33132",
        "phone": "+1 305-555-0374",
        "email": "frontdesk@biscaynedentalstudio.com",
        "google_maps_url": "https://maps.google.com/?q=Biscayne+Bay+Dental+Studio+Miami",
        "website_status": "NO_WEBSITE",
        "instagram_url": "https://instagram.com/biscayne_dental_studio",
        "rating": 4.7,
        "review_count": 41,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Empty website field on Google Maps profile.", "UNCERTAIN"),
            ("SEARCH_ENGINE_MATCH", '"Biscayne Bay Dental Studio" "Miami"', "No independent dental practice website active.", "CONFIRMED_ABSENT")
        ]
    },
    {
        "name": "SunPower Solutions of Texas",
        "category_id": "solar",
        "category_name": "Solar Installation Companies",
        "city": "Austin",
        "country_code": "US",
        "country_name": "United States",
        "address": "3401 S Lamar Blvd, Austin, TX 78704",
        "phone": "+1 512-555-0612",
        "email": "estimates@sunpowersolutionstx.com",
        "google_maps_url": "https://maps.google.com/?q=SunPower+Solutions+Austin",
        "website_status": "NO_WEBSITE",
        "facebook_url": "https://facebook.com/SunPowerSolutionsAustin",
        "rating": 4.6,
        "review_count": 29,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "No URL provided in official Google Places listing.", "UNCERTAIN"),
            ("SEARCH_ENGINE_MATCH", '"SunPower Solutions of Texas" "Austin"', "Zero independent domain presence detected.", "CONFIRMED_ABSENT")
        ]
    },
    {
        "name": "Pacific Coast Luxury Interiors",
        "category_id": "interior_design",
        "category_name": "Interior Design Companies",
        "city": "Los Angeles",
        "country_code": "US",
        "country_name": "United States",
        "address": "8560 Melrose Ave, West Hollywood, CA 90069",
        "phone": "+1 310-555-0923",
        "email": "studio@pacificcoastinteriors.com",
        "google_maps_url": "https://maps.google.com/?q=Pacific+Coast+Luxury+Interiors+LA",
        "website_status": "SOCIAL_MEDIA_ONLY",
        "instagram_url": "https://instagram.com/pacificcoast_interiors",
        "rating": 4.9,
        "review_count": 33,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "URL field set to Instagram creator account.", "CONFIRMED_SOCIAL"),
            ("SEARCH_ENGINE_MATCH", '"Pacific Coast Luxury Interiors" "Los Angeles"', "Exclusively utilizes Instagram showcase without independent portfolio.", "CONFIRMED_SOCIAL")
        ]
    },

    # ----------------- UNITED KINGDOM (UK) -----------------
    {
        "name": "Thames Valley Master Roofing",
        "category_id": "roofing",
        "category_name": "Roofing Companies",
        "city": "London",
        "country_code": "UK",
        "country_name": "United Kingdom",
        "address": "128 Wandsworth High St, London SW18 4JP",
        "phone": "+44 20 7946 0812",
        "email": "info@thamesvalleyroofing.co.uk",
        "google_maps_url": "https://maps.google.com/?q=Thames+Valley+Master+Roofing+London",
        "website_status": "NO_WEBSITE",
        "facebook_url": "https://facebook.com/ThamesValleyMasterRoofing",
        "rating": 4.8,
        "review_count": 38,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Missing website field on London Google Maps listing.", "UNCERTAIN"),
            ("DIRECTORY_FILTER", "checkatrade.com/thamesvalleyroofing", "Listed on trade directories only, no independent business domain.", "CONFIRMED_ABSENT")
        ]
    },
    {
        "name": "Manchester City Centre Plumbing & Heating",
        "category_id": "plumbing",
        "category_name": "Plumbing Companies",
        "city": "Manchester",
        "country_code": "UK",
        "country_name": "United Kingdom",
        "address": "45 Deansgate, Manchester M3 2AY",
        "phone": "+44 161 496 0382",
        "email": "service@manchesterplumbingheating.co.uk",
        "google_maps_url": "https://maps.google.com/?q=Manchester+City+Centre+Plumbing",
        "website_status": "SOCIAL_MEDIA_ONLY",
        "facebook_url": "https://facebook.com/ManchesterPlumbingHeating",
        "rating": 4.9,
        "review_count": 57,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Google Maps links to Facebook Business page.", "CONFIRMED_SOCIAL"),
            ("MULTI_SIGNAL_ABSENCE_CONFIRMATION", "Web audit", "No UK company domain active.", "CONFIRMED_SOCIAL")
        ]
    },
    {
        "name": "Birmingham Smile Clinic",
        "category_id": "dental",
        "category_name": "Dental Clinics",
        "city": "Birmingham",
        "country_code": "UK",
        "country_name": "United Kingdom",
        "address": "78 New St, Birmingham B2 4DU",
        "phone": "+44 121 496 0741",
        "email": "enquiries@birminghamsmileclinic.co.uk",
        "google_maps_url": "https://maps.google.com/?q=Birmingham+Smile+Clinic",
        "website_status": "NO_WEBSITE",
        "instagram_url": "https://instagram.com/birmingham_smile_clinic",
        "rating": 4.7,
        "review_count": 44,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Website field is blank.", "UNCERTAIN"),
            ("SEARCH_ENGINE_MATCH", '"Birmingham Smile Clinic" "Birmingham"', "Zero NHS or private standalone practice portal.", "CONFIRMED_ABSENT")
        ]
    },
    {
        "name": "West Yorkshire Commercial Cleaners",
        "category_id": "cleaning",
        "category_name": "Cleaning Companies",
        "city": "Leeds",
        "country_code": "UK",
        "country_name": "United Kingdom",
        "address": "12 Wellington St, Leeds LS1 4DL",
        "phone": "+44 113 496 0914",
        "email": "contracts@westyorkshirecleaners.co.uk",
        "google_maps_url": "https://maps.google.com/?q=West+Yorkshire+Commercial+Cleaners+Leeds",
        "website_status": "NO_WEBSITE",
        "facebook_url": "https://facebook.com/WestYorkshireCleaners",
        "rating": 4.6,
        "review_count": 26,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "No website listed.", "UNCERTAIN"),
            ("SEARCH_ENGINE_MATCH", "Leeds corporate registries", "Operates purely through local contracts and referrals without website.", "CONFIRMED_ABSENT")
        ]
    },

    # ----------------- AUSTRALIA (AU) -----------------
    {
        "name": "Harbour City Roofing Specialists",
        "category_id": "roofing",
        "category_name": "Roofing Companies",
        "city": "Sydney",
        "country_code": "AU",
        "country_name": "Australia",
        "address": "88 Pitt St, Sydney NSW 2000",
        "phone": "+61 2 8960 4123",
        "email": "quotes@harbourcityroofing.com.au",
        "google_maps_url": "https://maps.google.com/?q=Harbour+City+Roofing+Specialists+Sydney",
        "website_status": "NO_WEBSITE",
        "facebook_url": "https://facebook.com/HarbourCityRoofing",
        "rating": 4.8,
        "review_count": 49,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Unpopulated website property.", "UNCERTAIN"),
            ("SEARCH_ENGINE_MATCH", '"Harbour City Roofing Specialists" "Sydney"', "No dedicated .com.au domain registered or active.", "CONFIRMED_ABSENT")
        ]
    },
    {
        "name": "Melbourne Bayside Plumbing Co.",
        "category_id": "plumbing",
        "category_name": "Plumbing Companies",
        "city": "Melbourne",
        "country_code": "AU",
        "country_name": "Australia",
        "address": "210 Bay St, Brighton VIC 3186",
        "phone": "+61 3 9840 2231",
        "email": "dispatch@baysideplumbingmelb.com.au",
        "google_maps_url": "https://maps.google.com/?q=Melbourne+Bayside+Plumbing+Co",
        "website_status": "SOCIAL_MEDIA_ONLY",
        "facebook_url": "https://facebook.com/BaysidePlumbingMelb",
        "instagram_url": "https://instagram.com/baysideplumbing_melb",
        "rating": 4.9,
        "review_count": 62,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Directs to active Facebook business page.", "CONFIRMED_SOCIAL"),
            ("SEARCH_ENGINE_MATCH", '"Melbourne Bayside Plumbing Co" "Melbourne"', "Solely operates via Facebook & word of mouth.", "CONFIRMED_SOCIAL")
        ]
    },
    {
        "name": "Queensland Solar Direct",
        "category_id": "solar",
        "category_name": "Solar Installation Companies",
        "city": "Brisbane",
        "country_code": "AU",
        "country_name": "Australia",
        "address": "150 Queen St, Brisbane QLD 4000",
        "phone": "+61 7 3850 1192",
        "email": "info@queenslandsolardirect.com.au",
        "google_maps_url": "https://maps.google.com/?q=Queensland+Solar+Direct+Brisbane",
        "website_status": "NO_WEBSITE",
        "facebook_url": "https://facebook.com/QueenslandSolarDirect",
        "rating": 4.7,
        "review_count": 37,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Empty website field.", "UNCERTAIN"),
            ("SEARCH_ENGINE_MATCH", '"Queensland Solar Direct" "Brisbane"', "Independent website search returned negative.", "CONFIRMED_ABSENT")
        ]
    },
    {
        "name": "Perth Prestige Landscape Design",
        "category_id": "landscaping",
        "category_name": "Landscaping Companies",
        "city": "Perth",
        "country_code": "AU",
        "country_name": "Australia",
        "address": "45 St Georges Terrace, Perth WA 6000",
        "phone": "+61 8 9450 7821",
        "email": "consult@perthprestigelandscapes.com.au",
        "google_maps_url": "https://maps.google.com/?q=Perth+Prestige+Landscape+Design",
        "website_status": "SOCIAL_MEDIA_ONLY",
        "instagram_url": "https://instagram.com/perth_prestige_landscapes",
        "rating": 4.8,
        "review_count": 31,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Links to Instagram gallery profile.", "CONFIRMED_SOCIAL"),
            ("SEARCH_ENGINE_MATCH", '"Perth Prestige Landscape Design" "Perth"', "No standalone company website detected.", "CONFIRMED_SOCIAL")
        ]
    },

    # ----------------- GERMANY (DE) -----------------
    {
        "name": "Dachdeckerei Schmidt & Söhne",
        "category_id": "roofing",
        "category_name": "Roofing Companies",
        "city": "Berlin",
        "country_code": "DE",
        "country_name": "Germany",
        "address": "Friedrichstraße 185, 10117 Berlin",
        "phone": "+49 30 2094 5821",
        "email": "anfrage@dachdeckerei-schmidt-berlin.de",
        "google_maps_url": "https://maps.google.com/?q=Dachdeckerei+Schmidt+Berlin",
        "website_status": "NO_WEBSITE",
        "facebook_url": "https://facebook.com/DachdeckereiSchmidtBerlin",
        "rating": 4.8,
        "review_count": 46,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Keine Website im Google Unternehmensprofil hinterlegt.", "UNCERTAIN"),
            ("DIRECTORY_FILTER", "gelbeseiten.de/dachdecker-berlin", "Nur Branchenbucheintrag vorhanden, kein Webauftritt.", "CONFIRMED_ABSENT"),
            ("SEARCH_ENGINE_MATCH", '"Dachdeckerei Schmidt & Söhne" "Berlin"', "Unabhängige Websuche ergab keine Firmenwebsite.", "CONFIRMED_ABSENT")
        ]
    },
    {
        "name": "Münchner Meister-Sanitär & Heizung",
        "category_id": "plumbing",
        "category_name": "Plumbing Companies",
        "city": "Munich",
        "country_code": "DE",
        "country_name": "Germany",
        "address": "Leopoldstraße 112, 80802 München",
        "phone": "+49 89 3810 4920",
        "email": "notdienst@muenchner-meister-sanitaer.de",
        "google_maps_url": "https://maps.google.com/?q=Muenchner+Meister+Sanitaer+Muenchen",
        "website_status": "SOCIAL_MEDIA_ONLY",
        "facebook_url": "https://facebook.com/MeisterSanitaerMuenchen",
        "rating": 4.9,
        "review_count": 59,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Website verlinkt auf Facebook-Unternehmensseite.", "CONFIRMED_SOCIAL"),
            ("SEARCH_ENGINE_MATCH", '"Münchner Meister-Sanitär" "München"', "Keine unabhängige .de Domain aktiv.", "CONFIRMED_SOCIAL")
        ]
    },
    {
        "name": "Zahnarztpraxis Dr. Weber & Kollegen",
        "category_id": "dental",
        "category_name": "Dental Clinics",
        "city": "Hamburg",
        "country_code": "DE",
        "country_name": "Germany",
        "address": "Neuer Wall 42, 20354 Hamburg",
        "phone": "+49 40 4280 1934",
        "email": "termin@zahnarztpraxis-weber-hamburg.de",
        "google_maps_url": "https://maps.google.com/?q=Zahnarztpraxis+Dr+Weber+Hamburg",
        "website_status": "NO_WEBSITE",
        "rating": 4.7,
        "review_count": 39,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Webseitenfeld auf Google Maps leer.", "UNCERTAIN"),
            ("SEARCH_ENGINE_MATCH", '"Zahnarztpraxis Dr. Weber & Kollegen" "Hamburg"', "Keine Praxis-Homepage gefunden, Termine nur telefonisch.", "CONFIRMED_ABSENT")
        ]
    },
    {
        "name": "Frankfurter Bau & Sanierungsgruppe",
        "category_id": "construction",
        "category_name": "Construction Companies",
        "city": "Frankfurt",
        "country_code": "DE",
        "country_name": "Germany",
        "address": "Mainzer Landstraße 180, 60327 Frankfurt am Main",
        "phone": "+49 69 7590 3412",
        "email": "kontakt@frankfurter-bau-sanierung.de",
        "google_maps_url": "https://maps.google.com/?q=Frankfurter+Bau+Sanierung+Frankfurt",
        "website_status": "NO_WEBSITE",
        "facebook_url": "https://facebook.com/FrankfurterBauGruppe",
        "rating": 4.6,
        "review_count": 28,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Kein Webauftritt registriert.", "UNCERTAIN"),
            ("SEARCH_ENGINE_MATCH", '"Frankfurter Bau & Sanierungsgruppe" "Frankfurt"', "Keine offizielle Domain auffindbar.", "CONFIRMED_ABSENT")
        ]
    },

    # ----------------- UNITED ARAB EMIRATES (UAE) -----------------
    {
        "name": "Al Barsha Premium Roofing & Waterproofing",
        "category_id": "roofing",
        "category_name": "Roofing Companies",
        "city": "Dubai",
        "country_code": "UAE",
        "country_name": "United Arab Emirates",
        "address": "Sheikh Zayed Road, Al Barsha 1, Dubai",
        "phone": "+971 4 399 8241",
        "email": "info@albarsharoofing.ae",
        "google_maps_url": "https://maps.google.com/?q=Al+Barsha+Roofing+Waterproofing+Dubai",
        "website_status": "NO_WEBSITE",
        "facebook_url": "https://facebook.com/AlBarshaRoofingDubai",
        "rating": 4.8,
        "review_count": 51,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Empty website field in Dubai Google Maps profile.", "UNCERTAIN"),
            ("DIRECTORY_FILTER", "yellowpages.ae/albarsharoofing", "Directory entry only; zero independent web portal registered.", "CONFIRMED_ABSENT"),
            ("SEARCH_ENGINE_MATCH", '"Al Barsha Premium Roofing" "Dubai"', "Verified: no active commercial website.", "CONFIRMED_ABSENT")
        ]
    },
    {
        "name": "Gulf Coast Emergency Plumbing Services",
        "category_id": "plumbing",
        "category_name": "Plumbing Companies",
        "city": "Abu Dhabi",
        "country_code": "UAE",
        "country_name": "United Arab Emirates",
        "address": "Corniche St, Al Danah, Abu Dhabi",
        "phone": "+971 2 644 1983",
        "email": "dispatch@gulfcoastplumbing.ae",
        "google_maps_url": "https://maps.google.com/?q=Gulf+Coast+Plumbing+Abu+Dhabi",
        "website_status": "SOCIAL_MEDIA_ONLY",
        "facebook_url": "https://facebook.com/GulfCoastPlumbingAD",
        "instagram_url": "https://instagram.com/gulfcoast_plumbing_uae",
        "rating": 4.9,
        "review_count": 64,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Official listing links directly to Instagram page.", "CONFIRMED_SOCIAL"),
            ("SEARCH_ENGINE_MATCH", '"Gulf Coast Emergency Plumbing" "Abu Dhabi"', "Operates exclusively via WhatsApp hotline and social profile.", "CONFIRMED_SOCIAL")
        ]
    },
    {
        "name": "Emirates Aesthetic & Laser Clinic",
        "category_id": "beauty_clinic",
        "category_name": "Beauty and Aesthetic Clinics",
        "city": "Dubai",
        "country_code": "UAE",
        "country_name": "United Arab Emirates",
        "address": "Jumeirah Beach Road, Jumeirah 3, Dubai",
        "phone": "+971 4 348 7621",
        "email": "appointments@emiratesaesthetic.ae",
        "google_maps_url": "https://maps.google.com/?q=Emirates+Aesthetic+Laser+Clinic+Dubai",
        "website_status": "SOCIAL_MEDIA_ONLY",
        "instagram_url": "https://instagram.com/emirates_aesthetic_dubai",
        "rating": 4.9,
        "review_count": 73,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "Links directly to Instagram profile with 40k followers.", "CONFIRMED_SOCIAL"),
            ("SEARCH_ENGINE_MATCH", '"Emirates Aesthetic & Laser Clinic" "Dubai"', "No independent medical website or patient portal.", "CONFIRMED_SOCIAL")
        ]
    },
    {
        "name": "Sharjah Interior Architecture Studio",
        "category_id": "interior_design",
        "category_name": "Interior Design Companies",
        "city": "Sharjah",
        "country_code": "UAE",
        "country_name": "United Arab Emirates",
        "address": "Al Majaz Waterfront, Sharjah",
        "phone": "+971 6 556 9410",
        "email": "studio@sharjahinteriordesign.ae",
        "google_maps_url": "https://maps.google.com/?q=Sharjah+Interior+Architecture+Studio",
        "website_status": "NO_WEBSITE",
        "instagram_url": "https://instagram.com/sharjah_interiors",
        "rating": 4.7,
        "review_count": 34,
        "evidence": [
            ("GOOGLE_MAPS_FIELD_ANALYSIS", "maps_details.website", "No website listed.", "UNCERTAIN"),
            ("SEARCH_ENGINE_MATCH", '"Sharjah Interior Architecture Studio" "Sharjah"', "No registered domain.", "CONFIRMED_ABSENT")
        ]
    }
]

async def seed_database():
    await init_db()
    async with AsyncSessionLocal() as session:
        # Create an initial research job record
        job = ResearchJob(
            status="IDLE",
            mode="UNLIMITED",
            target_countries=json.dumps(["US", "UK", "AU", "DE", "UAE"]),
            target_categories=json.dumps(["roofing", "plumbing", "dental", "solar", "construction", "cleaning", "hvac", "real_estate", "landscaping", "auto_repair", "beauty_clinic", "interior_design"]),
            min_score=40,
            discovered_count=len(SAMPLE_PROSPECTS),
            verified_no_website_count=sum(1 for p in SAMPLE_PROSPECTS if p["website_status"] == "NO_WEBSITE"),
            social_only_count=sum(1 for p in SAMPLE_PROSPECTS if p["website_status"] == "SOCIAL_MEDIA_ONLY"),
            duplicates_skipped_count=0,
            current_activity="Database initialized with verified multi-country prospects."
        )
        session.add(job)
        await session.flush()

        for item in SAMPLE_PROSPECTS:
            has_social = bool(item.get("facebook_url") or item.get("instagram_url"))
            score, tier, is_qual, breakdown = calculate_lead_score(
                website_status=item["website_status"],
                operating_status="OPERATIONAL",
                phone=item.get("phone"),
                email=item.get("email"),
                has_social=has_social,
                rating=item.get("rating", 4.5),
                review_count=item.get("review_count", 20),
                category_id=item["category_id"],
                has_opportunity=True
            )

            opp_dossier = await generate_opportunity_dossier(
                business_name=item["name"],
                category_id=item["category_id"],
                category_name=item["category_name"],
                city=item["city"],
                country_name=item["country_name"],
                rating=item.get("rating", 4.5),
                review_count=item.get("review_count", 20),
                website_status=item["website_status"],
                facebook_url=item.get("facebook_url"),
                instagram_url=item.get("instagram_url")
            )

            biz = Business(
                name=item["name"],
                normalized_name=normalize_name(item["name"]),
                category_id=item["category_id"],
                category_name=item["category_name"],
                city=item["city"],
                country_code=item["country_code"],
                country_name=item["country_name"],
                address=item["address"],
                phone=item["phone"],
                phone_source_url=item["google_maps_url"],
                email=item.get("email"),
                email_source_url=item["google_maps_url"] if item.get("email") else None,
                google_maps_url=item["google_maps_url"],
                facebook_url=item.get("facebook_url"),
                instagram_url=item.get("instagram_url"),
                rating=item["rating"],
                review_count=item["review_count"],
                website_status=item["website_status"],
                is_verified=True,
                verification_strictness="strict",
                verification_timestamp=utcnow(),
                lead_score=score,
                qualification_tier=tier,
                is_qualified=is_qual,
                score_breakdown=json.dumps(breakdown),
                opportunity_summary=opp_dossier.get("why_needs_website"),
                opportunity_dossier=json.dumps(opp_dossier)
            )
            session.add(biz)
            await session.flush()

            for ev_type, query, finding, res in item["evidence"]:
                ev = VerificationEvidence(
                    business_id=biz.id,
                    evidence_type=ev_type,
                    query_used=query,
                    source_url=item["google_maps_url"],
                    finding=finding,
                    verification_result=res,
                    created_at=utcnow()
                )
                session.add(ev)

        await session.commit()
        print(f"Successfully seeded database with {len(SAMPLE_PROSPECTS)} verified prospects across US, UK, AU, DE, UAE.")

if __name__ == "__main__":
    asyncio.run(seed_database())

