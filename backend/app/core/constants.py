"""
Constants, Target Markets, Cities, Niches, Multilingual Mappings, and Search Queries
"""

COUNTRIES = {
    "US": {
        "name": "United States",
        "code": "US",
        "flag": "🇺🇸",
        "currency": "USD",
        "default_lang": "en",
        "cities": [
            "New York", "Los Angeles", "Chicago", "Houston", "Phoenix",
            "Philadelphia", "San Antonio", "San Diego", "Dallas", "Austin",
            "Jacksonville", "Fort Worth", "Columbus", "Charlotte", "Indianapolis",
            "San Francisco", "Seattle", "Denver", "Oklahoma City", "Nashville",
            "Washington", "Boston", "Las Vegas", "Portland", "Detroit",
            "Louisville", "Memphis", "Baltimore", "Milwaukee", "Albuquerque",
            "Tucson", "Fresno", "Sacramento", "Atlanta", "Kansas City",
            "Miami", "Raleigh", "Omaha", "Colorado Springs", "Long Beach",
            "Virginia Beach", "Oakland", "Minneapolis", "Tampa", "Tulsa",
            "Arlington", "New Orleans", "Wichita", "Cleveland", "Bakersfield"
        ]
    },
    "UK": {
        "name": "United Kingdom",
        "code": "UK",
        "flag": "🇬🇧",
        "currency": "GBP",
        "default_lang": "en",
        "cities": [
            "London", "Birmingham", "Manchester", "Leeds", "Glasgow",
            "Liverpool", "Newcastle", "Sheffield", "Bristol", "Belfast",
            "Edinburgh", "Leicester", "Nottingham", "Southampton", "Coventry",
            "Kingston upon Hull", "Bradford", "Stoke-on-Trent", "Wolverhampton", "Plymouth",
            "Derby", "Reading", "Northampton", "Portsmouth", "Luton",
            "Preston", "Aberdeen", "Milton Keynes", "Sunderland", "Norwich",
            "Swansea", "Bournemouth", "Swindon", "Dundee", "Huddersfield",
            "Poole", "Oxford", "Middlesbrough", "Blackpool", "Bolton",
            "Ipswich", "Telford", "York", "Peterborough", "Stockport",
            "Brighton", "Slough", "Gloucester", "Watford", "Exeter"
        ]
    },
    "AU": {
        "name": "Australia",
        "code": "AU",
        "flag": "🇦🇺",
        "currency": "AUD",
        "default_lang": "en",
        "cities": [
            "Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide",
            "Gold Coast", "Newcastle", "Canberra", "Sunshine Coast", "Wollongong",
            "Geelong", "Hobart", "Townsville", "Cairns", "Toowoomba",
            "Darwin", "Ballarat", "Bendigo", "Albury", "Launceston",
            "Mackay", "Rockhampton", "Bunbury", "Coffs Harbour", "Bundaberg",
            "Wagga Wagga", "Hervey Bay", "Mildura", "Shepparton", "Port Macquarie"
        ]
    },
    "DE": {
        "name": "Germany",
        "code": "DE",
        "flag": "🇩🇪",
        "currency": "EUR",
        "default_lang": "de",
        "cities": [
            "Berlin", "Hamburg", "Munich", "Cologne", "Frankfurt",
            "Stuttgart", "Düsseldorf", "Leipzig", "Dortmund", "Essen",
            "Bremen", "Dresden", "Hanover", "Nuremberg", "Duisburg",
            "Bochum", "Wuppertal", "Bielefeld", "Bonn", "Münster",
            "Karlsruhe", "Mannheim", "Augsburg", "Wiesbaden", "Gelsenkirchen",
            "Mönchengladbach", "Braunschweig", "Chemnitz", "Kiel", "Aachen",
            "Halle", "Magdeburg", "Freiburg", "Krefeld", "Lübeck",
            "Oberhausen", "Erfurt", "Mainz", "Rostock", "Kassel"
        ]
    },
    "UAE": {
        "name": "United Arab Emirates",
        "code": "UAE",
        "flag": "🇦🇪",
        "currency": "AED",
        "default_lang": "en",
        "cities": [
            "Dubai", "Abu Dhabi", "Sharjah", "Al Ain", "Ajman",
            "Ras Al Khaimah", "Fujairah", "Umm Al Quwain", "Khor Fakkan",
            "Dibba Al-Fujairah", "Kalba", "Hatta"
        ]
    }
}

# 12 Target Business Niches
NICHES = [
    {
        "id": "roofing",
        "name": "Roofing Companies",
        "aliases": {
            "en": ["roofing company", "roofing contractor", "roof repairs", "commercial roofing", "roof replacement"],
            "de": ["Dachdecker", "Dachdeckerei", "Dachsanierung", "Dachreparatur", "Bedachungen"],
            "ar": ["شركة مقاولات أسقف", "تصليح أسطح", "عزل أسطح", "مقاول سقف", "roofing contractor"]
        },
        "website_archetype": "Local Trade / High Ticket Services",
        "must_have_features": [
            "Interactive Quote Request Form",
            "Recent Projects Before/After Gallery",
            "Storm & Emergency Damage Claim Assistance",
            "Customer Testimonials & Warranty Badges",
            "Click-to-Call Emergency Dispatch",
            "Local Service Area Radius Map"
        ]
    },
    {
        "id": "plumbing",
        "name": "Plumbing Companies",
        "aliases": {
            "en": ["plumbing company", "emergency plumber", "plumbing contractor", "drain cleaning service", "pipe repair"],
            "de": ["Klempner", "Sanitärinstallateur", "Sanitär Notdienst", "Rohrreinigung", "Heizung Sanitär"],
            "ar": ["شركة سباكة", "سباك", "صيانة صحية", "تسليك مجاري", "plumbing services"]
        },
        "website_archetype": "Emergency On-Call Service",
        "must_have_features": [
            "24/7 Emergency Dispatch Button",
            "Upfront Pricing & Free Estimation Calculator",
            "Online Service Booking Calendar",
            "WhatsApp Instant Contact Integration",
            "License, Insurance & Guarantee Highlights",
            "Service Breakdown: Residential vs Commercial"
        ]
    },
    {
        "id": "dental",
        "name": "Dental Clinics",
        "aliases": {
            "en": ["dental clinic", "dentist", "family dentistry", "orthodontist", "cosmetic dentist"],
            "de": ["Zahnarzt", "Zahnarztpraxis", "Zahnklinik", "Kieferorthopäde", "Ästhetische Zahnheilkunde"],
            "ar": ["عيادة أسنان", "طبيب أسنان", "مركز أسنان", "تقويم أسنان", "dental clinic"]
        },
        "website_archetype": "Medical Healthcare & Trust Center",
        "must_have_features": [
            "Online Patient Appointment Booking",
            "Doctor Credentials & Team Bios",
            "Treatment Portfolios (Veneers, Implants, Whitening)",
            "Accepted Health Insurance & Payment Plans",
            "Patient Reviews & Virtual Clinic Tour",
            "Google Maps Navigation & Parking Guide"
        ]
    },
    {
        "id": "solar",
        "name": "Solar Installation Companies",
        "aliases": {
            "en": ["solar installation company", "solar energy contractor", "residential solar panels", "commercial solar"],
            "de": ["Solaranlagen", "Photovoltaik Installation", "PV-Anlagen Montage", "Solartechnik", "Solarmodule"],
            "ar": ["طاقة شمسية", "تركيب ألواح شمسية", "أنظمة طاقة متجددة", "solar energy company"]
        },
        "website_archetype": "High Investment Green Energy Solution",
        "must_have_features": [
            "Solar Savings & ROI Calculator",
            "Government Rebate & Tax Incentive Guide",
            "Battery Storage & Hybrid System Explainer",
            "Drone Aerial Installation Showcase",
            "Virtual Roof Assessment Request Form",
            "Commercial vs Residential Consultation Portals"
        ]
    },
    {
        "id": "construction",
        "name": "Construction Companies",
        "aliases": {
            "en": ["construction company", "general contractor", "home builder", "building contractor", "renovation contractor"],
            "de": ["Bauunternehmen", "Generalbauunternehmen", "Baugesellschaft", "Hochbau", "Hausbau"],
            "ar": ["شركة مقاولات وبناء", "مقاول عام", "تشييد مباني", "مقاولات عامة", "construction contractor"]
        },
        "website_archetype": "Commercial & Residential Enterprise Builder",
        "must_have_features": [
            "Multi-million Project Portfolio Gallery",
            "Architectural Capability Overview",
            "Safety Compliance & Accreditation Certifications",
            "Subcontractor & Vendor Tendering Portal",
            "Client Consultation Request & Blueprint Upload",
            "Timeline & Project Management Workflow Breakdown"
        ]
    },
    {
        "id": "cleaning",
        "name": "Cleaning Companies",
        "aliases": {
            "en": ["cleaning company", "commercial cleaning service", "residential cleaning", "office cleaning", "deep cleaning"],
            "de": ["Gebäudereinigung", "Reinigungsdienst", "Reinigungsfirma", "Büroreinigung", "Fensterreinigung"],
            "ar": ["شركة تنظيف", "خدمات تنظيف منازل", "تنظيف مكاتب", "تنظيف فلل", "cleaning services"]
        },
        "website_archetype": "Subscription & Recurring Service Engine",
        "must_have_features": [
            "Instant Online Square-Footage Rate Estimator",
            "Recurring Cleaning Plan Subscriptions",
            "Eco-friendly & Pet-safe Chemical Assurances",
            "Staff Background Check & Bonded Guarantee",
            "Checklists of What's Included per Service",
            "Direct Card Payment / Deposit Checkout"
        ]
    },
    {
        "id": "hvac",
        "name": "HVAC Companies",
        "aliases": {
            "en": ["HVAC company", "air conditioning repair", "heating contractor", "AC installation", "ventilation service"],
            "de": ["Klima- und Kältetechnik", "Heizungsbau", "Lüftungsbau", "Klimaanlagen Montage", "HVAC Notdienst"],
            "ar": ["شركة تكييف وتبريد", "صيانة مكيفات", "تصليح تكييف مركزي", "تهوية وتبريد", "HVAC maintenance"]
        },
        "website_archetype": "Seasonal Comfort & Urgent Repair Hub",
        "must_have_features": [
            "Immediate Dispatch Request for Heating/Cooling Outages",
            "Seasonal Tune-Up & Maintenance Membership Club",
            "Energy Efficiency SEER Rating Comparison Guide",
            "Brand Authorized Dealer Seals (Carrier, Trane, Daikin)",
            "Financing Options with 0% APR Details",
            "Indoor Air Quality (IAQ) Solutions Page"
        ]
    },
    {
        "id": "real_estate",
        "name": "Real Estate Agencies",
        "aliases": {
            "en": ["real estate agency", "realty company", "property brokers", "commercial real estate", "estate agents"],
            "de": ["Immobilienmakler", "Immobilienagentur", "Maklerbüro", "Immobilienbüro", "Gewerbeimmobilien"],
            "ar": ["وساطة عقارية", "شركة عقارات", "مكتب عقاري", "وسيط عقاري", "real estate broker"]
        },
        "website_archetype": "High-Value Property Showcase & Lead Magnet",
        "must_have_features": [
            "Interactive Property Listings with Filters & Maps",
            "Free Instant Home Valuation Assessment Tool",
            "Virtual 3D Tours & Video Walkthroughs",
            "Neighborhood Guides & Market Intelligence Reports",
            "Agent Profiles with Direct WhatsApp/Call Links",
            "Mortgage & Down-Payment Calculation Tools"
        ]
    },
    {
        "id": "landscaping",
        "name": "Landscaping Companies",
        "aliases": {
            "en": ["landscaping company", "landscape design", "lawn care service", "hardscaping contractor", "tree trimming"],
            "de": ["Garten- und Landschaftsbau", "GaLaBau", "Gartengestaltung", "Gartenpflege", "Baumpflege"],
            "ar": ["شركة تنسيق حدائق", "تصميم حدائق", "صيانة مسطحات خضراء", "شبكات ري", "landscaping contractor"]
        },
        "website_archetype": "Visual Inspiration & Aesthetic Outdoors",
        "must_have_features": [
            "Landscape Architecture Portfolio (Patios, Pools, Flora)",
            "Seasonal Lawn Maintenance Packages",
            "3D Outdoor Living Design Visualization Consultation",
            "Custom Hardscape Material Catalogs (Pavers, Stones)",
            "Client Review Carousels with Photos",
            "Property Size Consultation Form"
        ]
    },
    {
        "id": "auto_repair",
        "name": "Auto Repair Shops",
        "aliases": {
            "en": ["auto repair shop", "mechanic", "car repair service", "transmission repair", "brake service shop"],
            "de": ["Autowerkstatt", "KFZ-Werkstatt", "Autoreparatur", "Freie Werkstatt", "Karosseriebau"],
            "ar": ["ورشة تصليح سيارات", "كراج سيارات", "ميكانيكي سيارات", "فحص كمبيوتر سيارات", "auto mechanic"]
        },
        "website_archetype": "Trust-Based Local Automotive Center",
        "must_have_features": [
            "Online Vehicle Service Appointment Booking",
            "Make/Model Specialization Badges (BMW, Audi, Toyota, etc.)",
            "Towing & Roadside Assistance Hotline",
            "Transparent Diagnostic Inspection Reports",
            "Brake & Tire Package Promotions",
            "Waiting Lounge Amenities (WiFi, Loaner Cars)"
        ]
    },
    {
        "id": "beauty_clinic",
        "name": "Beauty and Aesthetic Clinics",
        "aliases": {
            "en": ["aesthetic clinic", "beauty clinic", "medical spa", "cosmetic clinic", "laser hair removal clinic"],
            "de": ["Kosmetikstudio", "Schönheitsklinik", "Ästhetikzentrum", "Hautarztpraxis Ästhetik", "Medical Spa"],
            "ar": ["عيادة تجميل", "مركز تجميل وطب تجميلي", "ليزر وبشرة", "عيادة جلدية وتجميل", "aesthetic clinic"]
        },
        "website_archetype": "Luxury Experience & Patient Transformation Hub",
        "must_have_features": [
            "Treatment Menu with Pricing & Duration Details",
            "Before-and-After Verified Transformation Gallery",
            "Practitioner Certifications & Medical Director Credentials",
            "VIP Loyalty Membership & Treatment Packages",
            "Online Consultation Deposit Booking",
            "Skincare Products E-Commerce Store Integration"
        ]
    },
    {
        "id": "interior_design",
        "name": "Interior Design Companies",
        "aliases": {
            "en": ["interior design company", "interior designer", "residential interior design", "commercial interior architecture"],
            "de": ["Innenarchitektur", "Innenarchitekturbüro", "Raumgestaltung", "Einrichtungsberatung", "Interieur Design"],
            "ar": ["شركة تصميم داخلي", "ديكور داخلي", "مهندس ديكور", "تصميم وتنفيذ ديكور", "interior design studio"]
        },
        "website_archetype": "Editorial Style Design Studio Portfolio",
        "must_have_features": [
            "High-Resolution Fullscreen Project Lookbook",
            "Design Philosophy & Process Breakdown (Concept to Turnkey)",
            "Press & Media Features (Vogue Living, Architectural Digest)",
            "Client Lifestyle Questionnaire for Discovery Calls",
            "Interactive Material & Moodboard Samples",
            "Residential vs Hospitality Commercial Portfolios"
        ]
    }
]

# Blacklisted directory and social media domains for strict verification
SOCIAL_DOMAINS = [
    "facebook.com", "fb.com", "instagram.com", "instagr.am",
    "linkedin.com", "twitter.com", "x.com", "tiktok.com",
    "youtube.com", "pinterest.com", "threads.net"
]

DIRECTORY_DOMAINS = [
    # General / US
    "yelp.com", "yellowpages.com", "yp.com", "whitepages.com",
    "bbb.org", "angis.com", "angi.com", "homeadvisor.com",
    "thumbtack.com", "mapquest.com", "superpages.com", "manta.com",
    "chamberofcommerce.com", "citysearch.com", "merchantcircle.com",
    "cylex.us.com", "cylex-usa.com", "ezlocal.com", "hotfrog.com",
    "brownbook.net", "zoominfo.com", "dnb.com", "kompass.com",
    "dealerwho.com", "statesdirectory.com", "epicbusinesshouston.com",
    "cardealership.com", "cars.com", "autotrader.com", "carfax.com",
    "edmunds.com", "cargurus.com", "tummytuckdoctors.net", "healthgrades.com",
    "zocdoc.com", "vitals.com", "webmd.com", "realself.com",
    # UK
    "yell.com", "thomsonlocal.com", "checkatrade.com", "trustatrader.com",
    "ratedpeople.com", "mybuilder.com", "scoot.co.uk", "freeindex.co.uk",
    "192.com", "touchlocal.com", "cylex-uk.co.uk",
    # AU
    "yellowpages.com.au", "truelocal.com.au", "womo.com.au", "hipages.com.au",
    "serviceseeking.com.au", "oneflare.com.au", "hotfrog.com.au",
    # Germany
    "gelbeseiten.de", "dasoertliche.de", "dastelefonbuch.de", "unternehmensauskunft.de",
    "kennstdueinen.de", "wer-kennt-den-besten.de", "cylex.de", "golocal.de",
    "11880.com", "firmenwissen.de", "handwerker-vergleich.de",
    # UAE
    "yellowpages.ae", "localsearch.ae", "reachuae.com", "atninfo.com",
    "dubaibizdirectory.com", "uaecontact.com", "connect.ae", "bayut.com", "propertyfinder.ae",
    # Global / Review Platforms
    "google.com", "google.co.uk", "google.com.au", "google.de", "google.ae",
    "maps.google.com", "trustpilot.com", "tripadvisor.com", "foursquare.com",
    "houzz.com", "bark.com", "groupon.com", "nextdoor.com", "wikipedia.org",
    "waze.com", "apple.com"
]

DIRECTORY_PATH_PATTERNS = [
    "/directory/", "/dealer/", "/dealers/", "/dt_listing/", "/listing/", "/listings/",
    "/profile/", "/biz/", "/firm/", "/contractor/", "/contractors/", "/doctor/",
    "/surgeon/", "/lawyer/", "/attorney/", "/location/", "/locations/", "/reviews/",
    "/ratings/", "/places/", "/yp/", "/business/", "/company/", "/store/", "/stores/"
]

def get_niche_by_id(niche_id: str):
    for n in NICHES:
        if n["id"] == niche_id:
            return n
    return None

def get_country_by_code(code: str):
    return COUNTRIES.get(code.upper())

