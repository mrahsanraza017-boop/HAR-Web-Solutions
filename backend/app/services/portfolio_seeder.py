import json
from sqlalchemy import select
from app.database import AsyncSessionLocal
from app.models import ServicePackage, PortfolioProject, ClientReview, SocialLink, CustomerAccount, AdminUser, PageContent
from app.core.auth_utils import hash_password

INITIAL_PAGE_CONTENTS = {
    "home": {
        "title": "Home Page Content",
        "subtitle": "Configure hero section headlines, subheadlines, and capability pillars",
        "content": {
            "badge_text": "Next-Gen Digital Architecture & Autonomous AI",
            "hero_title": "Enterprise AI Agents, Intelligent Voice Systems & High-Converting Web Platforms",
            "hero_subtitle": "Founded by Hafiz Ahmad Raza. We engineer bespoke websites starting from $80 (all plans excluding hosting), intelligent chatbots, autonomous workflows, and AI voice calling agents that scale local and global businesses.",
            "cta_primary_text": "Explore Services & Pricing",
            "cta_secondary_text": "Book Strategy Call",
            "pillars_badge": "Complete Digital Dominance",
            "pillars_title": "Specialized Solutions Engineered for High Growth",
            "pillars_subtitle": "From high-converting modern websites to autonomous multi-agent systems and real-time voice intelligence."
        }
    },
    "services": {
        "title": "Services Page Content",
        "subtitle": "Services overview, hosting notices, and bundle discount banners",
        "content": {
            "title": "Transparent Services & Architectural Packages",
            "subtitle": "Clear, milestone-driven pricing with no hidden costs. Starting from $80 for website development (all plans exclude hosting).",
            "hosting_disclaimer": "Note: All website packages exclude hosting and domain fees. You provide your preferred hosting account (e.g. Hostinger, Cloudflare, AWS), and we handle 100% of the architecture, custom setup, deployment, and optimization for free.",
            "bundle_title": "Multi-Service Bundle Discounts",
            "bundle_subtitle": "Combine website development with AI chatbots, autonomous agents, and voice bots to save up to 25% OFF total investment."
        }
    },
    "projects": {
        "title": "Projects Page Content",
        "subtitle": "Portfolio gallery heading and description",
        "content": {
            "title": "Selected Engineering & Client Deployments",
            "subtitle": "Explore verified case studies across modern web development, conversational AI bots, voice agents, and multi-agent systems."
        }
    },
    "reviews": {
        "title": "Reviews Page Content",
        "subtitle": "Client testimonials heading and rating metrics",
        "content": {
            "title": "Verified Client Testimonials & Results",
            "subtitle": "Real feedback from international clients who scaled their customer acquisition with HAR Web Solutions.",
            "satisfaction_rate": "99.4%",
            "avg_rating": "5.0 / 5.0",
            "happy_clients": "120+"
        }
    },
    "about": {
        "title": "About Page Content",
        "subtitle": "Founder biography, story, photo, and achievement metrics",
        "content": {
            "title": "About Hafiz Ahmad Raza & HAR Web Solutions",
            "subtitle": "Architecting Autonomous AI Agents, Real-Time Voice Intelligence & High-Converting Digital Platforms.",
            "founder_name": "Hafiz Ahmad Raza",
            "founder_titles": "Senior Full-Stack AI Engineer, Autonomous Agent Architect & Founder of HAR Web Solutions",
            "founder_bio": "Hafiz Ahmad Raza is a senior software architect and AI engineering pioneer specializing in autonomous agents, multi-agent systems, real-time voice intelligence, and high-performance digital platforms. With over 6 years of experience engineering software across 15+ countries, Hafiz combines deep full-stack mastery with cutting-edge LLM capabilities to build scalable digital engines for businesses worldwide.",
            "founder_image": "/founder_portrait.jpg",
            "years_experience": "6+ Years",
            "projects_completed": "120+",
            "countries_served": "15+ Countries",
            "client_satisfaction": "99.4%",
            "mission": "Empowering ambitious businesses with autonomous AI workforces, high-speed websites, and seamless digital infrastructure that drives measurable revenue."
        }
    },
    "contact": {
        "title": "Contact Page Content",
        "subtitle": "Business contact channels, working hours, and location",
        "content": {
            "title": "Get in Touch with Hafiz Ahmad Raza",
            "subtitle": "Ready to scale your business with enterprise web platforms and AI automation? Let's discuss your roadmap.",
            "email": "support@harwebsolutions.site",
            "phone": "+92 300 0000000",
            "address": "Lahore, Pakistan (Serving Clients Globally across US, UK, Canada, UAE, Europe)",
            "working_hours": "Monday - Saturday: 9:00 AM - 10:00 PM (PKT / UTC+5)",
            "google_meet_link": "https://meet.google.com/wdw-gpfr-bez"
        }
    },
    "global": {
        "title": "Global Brand Information",
        "subtitle": "Company name, primary branding, and footer settings",
        "content": {
            "business_name": "HAR Web Solutions",
            "owner_name": "Hafiz Ahmad Raza",
            "tagline": "Architecting Autonomous AI Agents, Intelligent Voice Systems & High-Converting Web Platforms.",
            "copyright_text": "© 2026 HAR Web Solutions. Founded by Hafiz Ahmad Raza. All rights reserved."
        }
    }
}

INITIAL_PACKAGES = [
    # ------------------ WEBSITE DEVELOPMENT (ALL PLANS EXCLUDE HOSTING) ------------------
    {
        "service_id": "web_development",
        "service_name": "Website Development",
        "hosting_category": None,
        "plan_name": "Starter Launch Website",
        "tagline": "Clean, high-converting digital presence for local businesses and contractors.",
        "price": 80.0,
        "billing_type": "one_time",
        "features": json.dumps([
            "Up to 5 Custom Mobile-Responsive Pages",
            "Hosting Excluded (Deploy on your preferred host/domain)",
            "Ultra-Fast Page Speed & Image Compression",
            "Free SSL Certificate Setup & Security Hardening",
            "Lead Capture & Quote Request Forms",
            "Direct WhatsApp Click-to-Chat Funnel",
            "Google Maps & Local Business SEO Setup",
            "4 Business Days Fast Turnaround"
        ]),
        "delivery_days": 4,
        "is_popular": False,
        "badge": "Starter Value ($80)",
        "is_active": True
    },
    {
        "service_id": "web_development",
        "service_name": "Website Development",
        "hosting_category": None,
        "plan_name": "Business Pro Platform",
        "tagline": "High-converting corporate platform with SEO foundations and dynamic lead funnels.",
        "price": 149.0,
        "billing_type": "one_time",
        "features": json.dumps([
            "Up to 10 Modern 3D-Styled Responsive Pages",
            "Hosting Excluded (Deploy on your preferred host/server)",
            "Integrated AI Chatbot & Lead Inquiry Routing",
            "Complete On-Page SEO & Structured Schema",
            "Interactive Portfolio & Customer Reviews Gallery",
            "Custom Domain & Business Email Linking",
            "Sub-1s Fast Worldwide Page Speed",
            "5 Business Days Delivery & 30 Days Free Support"
        ]),
        "delivery_days": 5,
        "is_popular": True,
        "badge": "Most Popular",
        "is_active": True
    },
    {
        "service_id": "web_development",
        "service_name": "Website Development",
        "hosting_category": None,
        "plan_name": "E-Commerce Storefront Engine",
        "tagline": "Full-fledged digital storefront and automated appointment booking engine.",
        "price": 239.0,
        "billing_type": "one_time",
        "features": json.dumps([
            "Complete Product Catalog & Inventory Management",
            "Hosting Excluded (Deploy on your preferred host/server)",
            "Stripe / PayPal / Credit Card Checkout Funnels",
            "Automated Booking & Google Calendar Sync",
            "WhatsApp Order & Booking Instant Alerts",
            "Speed & Conversion Rate Optimization",
            "Customer Account & Guest Checkout Flow",
            "7 Business Days Delivery & Priority Setup"
        ]),
        "delivery_days": 7,
        "is_popular": False,
        "badge": "Complete Storefront",
        "is_active": True
    },
    {
        "service_id": "web_development",
        "service_name": "Website Development",
        "hosting_category": None,
        "plan_name": "Enterprise Scaler Portal",
        "tagline": "Custom web architecture for firms requiring multi-location hubs and CRM integrations.",
        "price": 380.0,
        "billing_type": "one_time",
        "features": json.dumps([
            "Custom Multi-Page Portal or Multi-Location Architecture",
            "Hosting Excluded (Deploy on your preferred host/VPS/cloud)",
            "Custom 3D Animations & Interactive Elements",
            "CRM Integration (HubSpot, Zoho, or Custom Webhooks)",
            "Automated Daily Backup Configuration",
            "Multi-Language & Localization Architecture",
            "Full Git Source Code & Ownership Transfer",
            "10 Business Days VIP Delivery & 60 Days Support"
        ]),
        "delivery_days": 10,
        "is_popular": False,
        "badge": "Enterprise Grade",
        "is_active": True
    },

    # ------------------ AI CHATBOTS ------------------
    {
        "service_id": "ai_chatbots",
        "service_name": "AI Chatbots",
        "hosting_category": None,
        "plan_name": "Smart FAQ & Business Chatbot",
        "tagline": "Trained on your business knowledge base to answer questions 24/7 autonomously.",
        "price": 120.0,
        "billing_type": "one_time",
        "features": json.dumps([
            "Custom Trained on Your Services & Pricing",
            "Instant WhatsApp & Web Widget Embedding",
            "24/7 Autonomous Customer Inquiries Handling",
            "Multi-Language Support (English, Arabic, German, etc.)",
            "Custom Branded Voice & Conversational Persona",
            "Zero Hallucination Grounded Answers",
            "3 Days Delivery"
        ]),
        "delivery_days": 3,
        "is_popular": False,
        "badge": "Essential AI",
        "is_active": True
    },
    {
        "service_id": "ai_chatbots",
        "service_name": "AI Chatbots",
        "hosting_category": None,
        "plan_name": "Lead Qualification & Sales Closer Bot",
        "tagline": "Proactively qualifies incoming visitors, overcomes objections, and books appointments.",
        "price": 220.0,
        "billing_type": "one_time",
        "features": json.dumps([
            "High-Speed AI Conversational Sales Engine",
            "Proactive Lead Qualification (Budget, Need, Urgency)",
            "Automatic Phone & Email Extraction",
            "Direct Google Meet & Calendar Booking Sync",
            "Handles Pricing & Social-Media Objections",
            "Instant WhatsApp Alert to Business Owner",
            "5 Days Delivery & Script Optimization"
        ]),
        "delivery_days": 5,
        "is_popular": True,
        "badge": "High ROI Closer",
        "is_active": True
    },
    {
        "service_id": "ai_chatbots",
        "service_name": "AI Chatbots",
        "hosting_category": None,
        "plan_name": "Autonomous Multichannel AI Concierge",
        "tagline": "Unified conversational intelligence across Web, WhatsApp, Instagram, and CRM.",
        "price": 360.0,
        "billing_type": "one_time",
        "features": json.dumps([
            "Omnichannel Deployment (WhatsApp + Website + Instagram)",
            "Cross-Channel Memory & Customer Dealings Sync",
            "Real-Time Database Lookup & Order Tracking",
            "Custom Function Calling & Stripe Payment Links",
            "Automated Human Handoff Escalation Triggers",
            "Analytics Dashboard & Conversion Tracking",
            "7 Days Delivery & Full System Integration"
        ]),
        "delivery_days": 7,
        "is_popular": False,
        "badge": "Omnichannel Suite",
        "is_active": True
    },

    # ------------------ AI AGENTS ------------------
    {
        "service_id": "ai_agents",
        "service_name": "AI Agents",
        "hosting_category": None,
        "plan_name": "Workflow & Data Automator Agent",
        "tagline": "Autonomous agent that automates repetitive business processes and data pipelines.",
        "price": 180.0,
        "billing_type": "one_time",
        "features": json.dumps([
            "Autonomous Scheduled Web & Data Extraction",
            "Email & PDF Invoice Parsing to Google Sheets / CRM",
            "Webhook-Triggered Smart Decision Logic",
            "Error Self-Correction & Failure Retries",
            "Daily Executive Telegram / WhatsApp Digest",
            "Cloud Hosted with 99.9% Uptime",
            "4 Days Delivery"
        ]),
        "delivery_days": 4,
        "is_popular": False,
        "badge": "Time Saver",
        "is_active": True
    },
    {
        "service_id": "ai_agents",
        "service_name": "AI Agents",
        "hosting_category": None,
        "plan_name": "Autonomous Lead Hunter & Research Agent",
        "tagline": "End-to-end research agent discovering unserved businesses and verifying contact details.",
        "price": 340.0,
        "billing_type": "one_time",
        "features": json.dumps([
            "Google Maps & Local Keyword Autonomous Exploration",
            "Strict Non-Website Verification Pipeline",
            "E.164 Phone Verification & WhatsApp Validation",
            "Opportunity Dossier & Strategic Gap Analysis",
            "Automated Personalized Pitch Formulation",
            "CSV / Excel Export Center & Live Dashboard",
            "6 Days Delivery & Full Source Deployment"
        ]),
        "delivery_days": 6,
        "is_popular": True,
        "badge": "Lead Generation Engine",
        "is_active": True
    },
    {
        "service_id": "ai_agents",
        "service_name": "AI Agents",
        "hosting_category": None,
        "plan_name": "Cognitive Multi-Agent Enterprise Swarm",
        "tagline": "Orchestrated agent team collaborating on research, coding, analysis, and execution.",
        "price": 590.0,
        "billing_type": "one_time",
        "features": json.dumps([
            "Coordinator + Researcher + Verifier Agent Swarm",
            "Shared Memory Board & Dynamic Tool Execution",
            "Custom MCP / API Integrations",
            "Autonomous Decision-Making & Conflict Resolution",
            "Self-Improving Knowledge Retrieval (RAG)",
            "Comprehensive Security & Sandboxed Execution",
            "10 Days Delivery & Custom Architecture Consulting"
        ]),
        "delivery_days": 10,
        "is_popular": False,
        "badge": "Cutting Edge",
        "is_active": True
    },

    # ------------------ AI CALLING AGENTS ------------------
    {
        "service_id": "ai_calling_agents",
        "service_name": "AI Calling Agents",
        "hosting_category": None,
        "plan_name": "Inbound AI Receptionist & Scheduler",
        "tagline": "Human-like voice AI answering phone calls, answering questions, and booking appointments.",
        "price": 250.0,
        "billing_type": "one_time",
        "features": json.dumps([
            "Ultra-Realistic Latency (Sub-600ms Voice Stream)",
            "Answering Inbound Calls 24/7/365",
            "Google Calendar & Google Meet Direct Scheduling",
            "Natural Interruption & Speech Pausing Handling",
            "SMS Confirmation Follow-Up Sent to Caller",
            "Dedicated Phone Number Provisioning",
            "5 Days Delivery & Voice Tuning"
        ]),
        "delivery_days": 5,
        "is_popular": False,
        "badge": "24/7 Voice Desk",
        "is_active": True
    },
    {
        "service_id": "ai_calling_agents",
        "service_name": "AI Calling Agents",
        "hosting_category": None,
        "plan_name": "Outbound Lead Qualification Voice Agent",
        "tagline": "Scalable voice agent calling prospect lists to qualify leads and transfer hot deals.",
        "price": 450.0,
        "billing_type": "one_time",
        "features": json.dumps([
            "Autonomous Outbound Dialing with TCPA Compliance",
            "Dynamic Script Personalization per Prospect Niche",
            "Handles Complex Gatekeeper & Pricing Objections",
            "Live Call Transfer to Owner Mobile upon Interest",
            "Real-Time Call Audio Recording & Sentiment Transcripts",
            "Automatic CRM Lead Status Update",
            "7 Days Delivery & Performance Calibration"
        ]),
        "delivery_days": 7,
        "is_popular": True,
        "badge": "Outbound Growth",
        "is_active": True
    },
    {
        "service_id": "ai_calling_agents",
        "service_name": "AI Calling Agents",
        "hosting_category": None,
        "plan_name": "Omnichannel Enterprise Voice Concierge",
        "tagline": "Bespoke voice intelligence with custom brand voice cloning and telephony SIP trunking.",
        "price": 750.0,
        "billing_type": "one_time",
        "features": json.dumps([
            "Custom Studio Voice Clone of Founder / Executive",
            "Multi-Accent & Multi-Language Real-Time Switching",
            "Full Telephony Trunking (Twilio, Vonage, or Private PBX)",
            "Enterprise CRM Two-Way Deep Sync",
            "Real-Time Background Knowledge Search During Calls",
            "Dedicated Support Line & Priority SLA",
            "12 Days Delivery & End-to-End Testing"
        ]),
        "delivery_days": 12,
        "is_popular": False,
        "badge": "Enterprise Voice",
        "is_active": True
    }
]

INITIAL_PROJECTS = [
    {
        "title": "Apex Roofing & Solar Growth Platform",
        "service_id": "web_development",
        "category_name": "Website Development",
        "client_name": "Apex Roofing LLC (Houston, TX)",
        "description": "Engineered a high-converting 3D interactive web portal for a multi-crew roofing company with an instant drone inspection quote calculator and direct WhatsApp inquiry routing.",
        "image_url": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
        "demo_url": "https://apexroofing-demo.harwebsolutions.com",
        "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ",  # Replaceable in panel
        "tech_stack": json.dumps(["React", "TailwindCSS", "WhatsApp Webhook", "SEO Schema", "Client Hosting Setup"]),
        "metrics": "+340% Lead Inquiries in 60 Days",
        "is_featured": True
    },
    {
        "title": "Autonomous B2B Lead Generator Agent",
        "service_id": "ai_agents",
        "category_name": "Autonomous AI Agents",
        "client_name": "Digital Reach Agency",
        "description": "Constructed an autonomous research agent that crawls Google Maps in 5 countries, rigorously verifies non-website businesses, validates phone numbers, and coordinates outreach.",
        "image_url": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
        "demo_url": "http://127.0.0.1:8000",
        "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ",
        "tech_stack": json.dumps(["Python", "FastAPI", "Groq LLaMA 3.3 70B", "SQLite", "AsyncIO", "React"]),
        "metrics": "2,400+ Verified Leads Discovered / Week",
        "is_featured": True
    },
    {
        "title": "Omnichannel AI Sales Closer & Booking Bot",
        "service_id": "ai_chatbots",
        "category_name": "AI Chatbots & Conversational AI",
        "client_name": "Lumina Dental & Aesthetic Clinic",
        "description": "Multi-turn sales bot that handles patient inquiries across WhatsApp and web, qualifies treatment needs, overcomes pricing hesitation, and schedules appointments via Google Meet.",
        "image_url": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
        "demo_url": "https://luminaclinic-chat.harwebsolutions.com",
        "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ",
        "tech_stack": json.dumps(["Groq LLaMA 3.3", "WhatsApp Cloud API", "Google Calendar API", "FastAPI"]),
        "metrics": "68% Booking Conversion Rate",
        "is_featured": True
    },
    {
        "title": "Voice AI Inbound Receptionist & Dispatcher",
        "service_id": "ai_calling_agents",
        "category_name": "AI Calling & Voice Agents",
        "client_name": "Metro Emergency HVAC & Plumbing",
        "description": "Human-parity voice AI receptionist that answers 24/7 emergency dispatch calls, gathers diagnostic details, routes technicians, and schedules urgent service bookings.",
        "image_url": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80",
        "demo_url": "https://metrohvac-voice.harwebsolutions.com",
        "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ",
        "tech_stack": json.dumps(["Twilio Voice SIP", "Deepgram Nova", "Groq LPU", "Cartesia Sonic Voice"]),
        "metrics": "< 450ms Voice Latency | Zero Missed Calls",
        "is_featured": True
    }
]

INITIAL_REVIEWS = [
    {
        "client_name": "Marcus Vance",
        "client_title": "Managing Director, Vance Roofing & Contracting",
        "client_avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
        "service_rendered": "Website Development (Business Pro) + AI Chatbot",
        "rating": 5,
        "review_text": "Hafiz Ahmad Raza and HAR Web Solutions transformed our business. We operated for 8 years with only a Facebook page and missed so many high-ticket commercial roof quotes. Within two weeks of launching our site and WhatsApp sales bot, we closed $34,000 in new contracts!",
        "verified_buyer": True,
        "project_url": "https://vanceroofing.com"
    },
    {
        "client_name": "Dr. Sarah Jenkins",
        "client_title": "Founder & Clinical Director, Jenkins Aesthetic Care",
        "client_avatar": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
        "service_rendered": "Enterprise Web Platform + AI Calling Agent",
        "rating": 5,
        "review_text": "The 3D portfolio and automated booking system is incredible. The AI voice receptionist answers patient inquiries at 11 PM and schedules Google Meet consultations automatically without my staff lifting a finger. Professionalism at the highest standard.",
        "verified_buyer": True,
        "project_url": "https://jenkinsaesthetics.com"
    },
    {
        "client_name": "David Al-Mansoor",
        "client_title": "CEO, Al-Mansoor Luxury Real Estate (Dubai)",
        "client_avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
        "service_rendered": "4-Service Enterprise Suite (Web + Agents + Chatbot + Voice)",
        "rating": 5,
        "review_text": "We bought the complete 4-service bundle with the 25% discount. The autonomous research agent finds prime unrepresented commercial properties, and the Groq-powered WhatsApp bot nurtures foreign investors directly. Hafiz Ahmad Raza is a master software architect.",
        "verified_buyer": True,
        "project_url": "https://almansoorluxury.com"
    },
    {
        "client_name": "Elena Rostova",
        "client_title": "Operations Lead, CleanPro Commercial Services",
        "client_avatar": "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80",
        "service_rendered": "Starter Website Package ($80) + Lead Qualification Bot",
        "rating": 5,
        "review_text": "Starting at only $80, the value is unbeatable. Our conversion rate doubled because visitors can now get an instant estimate and book on WhatsApp in seconds. Highly recommended!",
        "verified_buyer": True,
        "project_url": "https://cleanprocommercial.com"
    }
]

INITIAL_SOCIAL_LINKS = [
    {
        "platform_name": "LinkedIn",
        "platform_key": "linkedin",
        "url": "https://linkedin.com/in/hafiz-ahmad-raza",
        "icon_name": "Linkedin",
        "is_active": True,
        "display_order": 1
    },
    {
        "platform_name": "GitHub",
        "platform_key": "github",
        "url": "https://github.com/hafizahmadraza",
        "icon_name": "Github",
        "is_active": True,
        "display_order": 2
    },
    {
        "platform_name": "Twitter / X",
        "platform_key": "twitter",
        "url": "https://x.com/harwebsolutions",
        "icon_name": "Twitter",
        "is_active": True,
        "display_order": 3
    },
    {
        "platform_name": "WhatsApp Direct",
        "platform_key": "whatsapp",
        "url": "https://wa.me/923158699548",
        "icon_name": "MessageCircle",
        "is_active": True,
        "display_order": 4
    },
    {
        "platform_name": "YouTube Channel",
        "platform_key": "youtube",
        "url": "https://youtube.com/@harwebsolutions",
        "icon_name": "Youtube",
        "is_active": True,
        "display_order": 5
    }
]

def detect_social_platform(url: str):
    """
    Automatically detects platform name, key, and icon from any pasted URL.
    Supports Twitter/X, LinkedIn, GitHub, YouTube, Facebook, Instagram, TikTok, Discord, Telegram, WhatsApp, etc.
    """
    u = url.lower()
    if "linkedin.com" in u:
        return {"name": "LinkedIn", "key": "linkedin", "icon": "Linkedin"}
    elif "twitter.com" in u or "x.com" in u:
        return {"name": "Twitter / X", "key": "twitter", "icon": "Twitter"}
    elif "github.com" in u:
        return {"name": "GitHub", "key": "github", "icon": "Github"}
    elif "youtube.com" in u or "youtu.be" in u:
        return {"name": "YouTube", "key": "youtube", "icon": "Youtube"}
    elif "facebook.com" in u or "fb.com" in u:
        return {"name": "Facebook", "key": "facebook", "icon": "Facebook"}
    elif "instagram.com" in u:
        return {"name": "Instagram", "key": "instagram", "icon": "Instagram"}
    elif "tiktok.com" in u:
        return {"name": "TikTok", "key": "tiktok", "icon": "Video"}
    elif "discord.com" in u or "discord.gg" in u:
        return {"name": "Discord", "key": "discord", "icon": "MessageSquare"}
    elif "t.me" in u or "telegram.org" in u:
        return {"name": "Telegram", "key": "telegram", "icon": "Send"}
    elif "wa.me" in u or "whatsapp.com" in u:
        return {"name": "WhatsApp", "key": "whatsapp", "icon": "MessageCircle"}
    elif "medium.com" in u:
        return {"name": "Medium", "key": "medium", "icon": "BookOpen"}
    elif "dribbble.com" in u:
        return {"name": "Dribbble", "key": "dribbble", "icon": "Dribbble"}
    elif "behance.net" in u:
        return {"name": "Behance", "key": "behance", "icon": "Palette"}
    else:
        # Extract domain name gracefully
        import re
        match = re.search(r"https?://(?:www\.)?([^/]+)", u)
        domain = match.group(1).split(".")[0].capitalize() if match else "Website"
        return {"name": domain, "key": domain.lower(), "icon": "Globe"}

async def seed_portfolio_data():
    """Seed initial high-converting HAR Web Solutions portfolio data if not present"""
    async with AsyncSessionLocal() as session:
        # Check packages
        pkg_res = await session.execute(select(ServicePackage))
        if len(pkg_res.scalars().all()) == 0:
            for item in INITIAL_PACKAGES:
                session.add(ServicePackage(**item))
            await session.commit()

        # Check projects
        proj_res = await session.execute(select(PortfolioProject))
        if len(proj_res.scalars().all()) == 0:
            for item in INITIAL_PROJECTS:
                session.add(PortfolioProject(**item))
            await session.commit()

        # Check reviews
        rev_res = await session.execute(select(ClientReview))
        if len(rev_res.scalars().all()) == 0:
            for item in INITIAL_REVIEWS:
                session.add(ClientReview(**item))
            await session.commit()

        # Check social links
        soc_res = await session.execute(select(SocialLink))
        if len(soc_res.scalars().all()) == 0:
            for item in INITIAL_SOCIAL_LINKS:
                session.add(SocialLink(**item))
            await session.commit()

        # Check default Owner Admin
        admin_res = await session.execute(select(AdminUser))
        if len(admin_res.scalars().all()) == 0:
            owner_admin = AdminUser(
                name="Hafiz Ahmad Raza",
                email="admin@harwebsolutions.com",
                password_hash=hash_password("Admin@HAR2026!"),
                role="OWNER",
                is_verified=True
            )
            session.add(owner_admin)
            await session.commit()

        # Seed / verify Page Content records
        for key, page_data in INITIAL_PAGE_CONTENTS.items():
            page_res = await session.execute(select(PageContent).where(PageContent.page_key == key))
            existing_page = page_res.scalar_one_or_none()
            if not existing_page:
                new_page = PageContent(
                    page_key=key,
                    title=page_data["title"],
                    subtitle=page_data["subtitle"],
                    content_json=json.dumps(page_data["content"])
                )
                session.add(new_page)
        await session.commit()

