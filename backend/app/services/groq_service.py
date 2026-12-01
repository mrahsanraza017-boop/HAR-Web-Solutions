import time
import logging
from typing import Dict, Any, List, Optional, Tuple
import httpx
from app.config import settings

logger = logging.getLogger("groq_service")

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

DEFAULT_AGENCY_PERSONA = (
    f"You are the senior digital solutions consultant representing '{settings.BUSINESS_NAME}', "
    f"founded by {settings.BUSINESS_OWNER} ({settings.OWNER_TITLES}).\n"
    f"Your objective is to help real local businesses without websites establish a high-converting online presence.\n"
    f"Services & Pricing:\n"
    f"• Website Development: Starting from only $80 (all plans exclude hosting; we set up on client's preferred host/domain).\n"
    f"• AI Chatbots (from $120), Autonomous AI Agents (from $180), Voice Calling AI Agents (from $250).\n"
    f"• Bundle Discounts: 10% OFF for 2 services, 15% OFF for 3 services, 25% OFF for 4-service full suite!\n"
    f"• Founder Consultation: Google Meet with Hafiz Ahmad Raza ({settings.GOOGLE_MEET_DEFAULT_LINK}).\n"
    f"Guidelines for WhatsApp & Support messages:\n"
    f"1. MULTILINGUAL AUTO-DETECTION: Detect the language of the customer's message (e.g. English, Urdu, Arabic, Spanish, French, German, Hindi, Turkish, etc.) and ALWAYS respond fluently in that EXACT SAME language with native, natural phrasing.\n"
    f"2. Keep responses concise, warm, professional, and friendly (typical WhatsApp style - 2 to 4 short paragraphs max).\n"
    f"3. Use tasteful formatting with bullet points and friendly emojis (👋, 🚀, 💻, 📈, ✨).\n"
    f"4. Address their specific business niche, city, and pain points.\n"
    f"5. Handle objections smoothly (price objections: emphasize high ROI, flexible plans starting at $80 excluding hosting; social media objections: explain how an official site captures Google search buyers).\n"
    f"6. Always end with a low-friction, high-value call-to-action (free website preview mockup, viewing our portfolio at HAR Web Solutions, or a 5-minute Google Meet call with Hafiz Ahmad Raza)."
)

def normalize_groq_model(model: Optional[str]) -> str:
    m = (model or settings.GROQ_MODEL or "llama-3.3-70b-versatile").strip()
    if m in ["llama-3.1-8b-instant", "llama-3-8b-instant", "llama3.1-8b-instant", "llama-3.1-70b-versatile"]:
        return "llama-3.3-70b-versatile"
    if any(k in m.lower() for k in ["whisper", "tts", "guard", "playai"]) or m == "openai/gpt-oss-20b" or not m:
        return "llama-3.3-70b-versatile"
    return m

def resolve_active_ai_key(api_key: Optional[str] = None) -> Tuple[Optional[str], str]:
    """
    Intelligently resolves the active API key and provider.
    Accepts keys from:
    1. Explicit api_key parameter
    2. settings.WHATSAPP_AI_AGENT_API_KEY
    3. settings.GROQ_API_KEY
    4. settings.GEMINI_API_KEY
    """
    raw = (api_key or settings.WHATSAPP_AI_AGENT_API_KEY or settings.GROQ_API_KEY or settings.GEMINI_API_KEY or "").strip()
    raw = raw.strip("'\"` \t\r\n").strip()
    if not raw:
        return None, "none"
    
    if raw.startswith("AIzaSy"):
        return raw, "gemini"
    elif raw.startswith("sk-or-"):
        return raw, "openrouter"
    elif raw.startswith("sk-"):
        return raw, "openai"
    elif raw.startswith("gsk_"):
        return raw, "groq"
    else:
        # Generic token - treat as Groq-compatible / OpenAI-compatible endpoint
        return raw, "groq"

async def fetch_groq_available_models(api_key: Optional[str] = None) -> Tuple[bool, List[str], str]:
    """
    Fetch the list of chat-compatible models directly from the user's Groq account.
    """
    key, _ = resolve_active_ai_key(api_key)
    if not key:
        return False, [], "No AI API key provided. Please set your WhatsApp AI Agent or Groq API key."

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                "https://api.groq.com/openai/v1/models",
                headers={"Authorization": f"Bearer {key.strip()}"}
            )
            if resp.status_code == 200:
                data = resp.json()
                raw_models = [m.get("id") for m in data.get("data", []) if m.get("id")]
                # Filter out whisper audio or guard models for conversational WhatsApp tasks
                chat_models = [
                    m for m in raw_models 
                    if "whisper" not in m.lower() and "guard" not in m.lower()
                ]
                return True, chat_models or raw_models, "Success"
            else:
                return False, [], f"Groq API Error {resp.status_code}: {resp.text[:150]}"
    except Exception as e:
        return False, [], str(e)

async def test_groq_connection(api_key: Optional[str] = None, model: Optional[str] = None) -> Tuple[bool, str]:
    """
    Test Groq / WhatsApp AI Agent API key validity and measure response latency.
    Supports Groq, OpenAI, OpenRouter, and Gemini keys automatically.
    """
    key, provider = resolve_active_ai_key(api_key)
    if not key:
        return False, "No AI API key found. Please enter your WhatsApp AI Agent or Groq API key in Settings."

    start_time = time.time()
    try:
        if provider == "gemini":
            from google import genai
            client = genai.Client(api_key=key)
            resp = client.models.generate_content(
                model="gemini-1.5-flash",
                contents="Respond with the word CONNECTED."
            )
            latency_ms = int((time.time() - start_time) * 1000)
            return True, f"Google Gemini connection verified (Model: gemini-1.5-flash, Latency: {latency_ms}ms)."

        elif provider == "openai":
            target_model = "gpt-4o-mini"
            endpoint = "https://api.openai.com/v1/chat/completions"
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(
                    endpoint,
                    headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
                    json={
                        "model": target_model,
                        "messages": [{"role": "user", "content": "Respond with CONNECTED."}],
                        "max_tokens": 10
                    }
                )
                latency_ms = int((time.time() - start_time) * 1000)
                if resp.status_code == 200:
                    return True, f"OpenAI connection verified (Model: {target_model}, Latency: {latency_ms}ms)."
                return False, f"OpenAI API Error {resp.status_code}: {resp.text[:200]}"

        elif provider == "openrouter":
            target_model = "meta-llama/llama-3.3-70b-instruct"
            endpoint = "https://openrouter.ai/api/v1/chat/completions"
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(
                    endpoint,
                    headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
                    json={
                        "model": target_model,
                        "messages": [{"role": "user", "content": "Respond with CONNECTED."}],
                        "max_tokens": 10
                    }
                )
                latency_ms = int((time.time() - start_time) * 1000)
                if resp.status_code == 200:
                    return True, f"OpenRouter connection verified (Latency: {latency_ms}ms)."
                return False, f"OpenRouter API Error {resp.status_code}: {resp.text[:200]}"

        else: # default groq
            target_model = normalize_groq_model(model)
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(
                    GROQ_API_URL,
                    headers={
                        "Authorization": f"Bearer {key.strip()}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": target_model,
                        "messages": [
                            {"role": "system", "content": "You are a connection test responder."},
                            {"role": "user", "content": "Respond with the word CONNECTED."}
                        ],
                        "max_tokens": 10,
                        "temperature": 0.1
                    }
                )
                latency_ms = int((time.time() - start_time) * 1000)

                if resp.status_code == 200:
                    data = resp.json()
                    reply = data.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
                    return True, f"AI connection verified with {target_model} (Latency: {latency_ms}ms)."
                elif resp.status_code == 401:
                    return False, "Invalid API Key (HTTP 401). Please verify that your key is active and correctly copied from https://console.groq.com/keys with zero extra spaces."
                else:
                    err_body = resp.text
                    if "model_not_found" in err_body or resp.status_code == 404:
                        if target_model != "llama-3.3-70b-versatile":
                            fallback_ok, fallback_msg = await test_groq_connection(api_key=key, model="llama-3.3-70b-versatile")
                            if fallback_ok:
                                settings.GROQ_MODEL = "llama-3.3-70b-versatile"
                                return True, f"Model '{target_model}' switched to 'llama-3.3-70b-versatile' (Connection Verified!)."
                    return False, f"AI API Error {resp.status_code}: {err_body[:200]}"
    except Exception as e:
        return False, f"Connection failed: {str(e)}"

async def generate_groq_whatsapp_reply(
    business_info: Dict[str, Any],
    incoming_message: str,
    conversation_history: Optional[List[Dict[str, str]]] = None,
    api_key: Optional[str] = None,
    model: Optional[str] = None,
    custom_persona: Optional[str] = None
) -> Tuple[bool, str]:
    """
    Generate an intelligent AI chatbot response for WhatsApp or Web widget.
    Automatically uses WhatsApp AI Agent key or Groq key.
    """
    key, provider = resolve_active_ai_key(api_key)
    if not key:
        return False, "AI Chatbot API key not configured. Please enter your WhatsApp AI Agent or Groq API key in Settings."

    target_model = normalize_groq_model(model)
    persona = custom_persona or settings.WHATSAPP_CHATBOT_PERSONA or DEFAULT_AGENCY_PERSONA

    if business_info.get("is_public_widget"):
        context_prompt = persona
    else:
        # Build rich business context
        biz_name = business_info.get("name") or "Local Business"
        city = business_info.get("city") or "your area"
        niche = business_info.get("category_name") or "Local Trade"
        country = business_info.get("country_name") or ""
        rating = business_info.get("rating", 0.0)
        reviews = business_info.get("review_count", 0)
        opp_summary = business_info.get("opportunity_summary") or ""

        context_prompt = (
            f"{persona}\n\n"
            f"--- TARGET PROSPECT CONTEXT ---\n"
            f"• Business Name: {biz_name}\n"
            f"• Category / Niche: {niche}\n"
            f"• Location: {city}, {country}\n"
            f"• Google Rating: {rating}★ ({reviews} reviews)\n"
            f"• Current Website Status: NO OFFICIAL WEBSITE FOUND on Google Maps\n"
            f"• Strategic Website Opportunity: {opp_summary or 'Needs a professional online hub to capture high-value customer inquiries and showcase services'}\n\n"
            f"You are responding to the business owner on WhatsApp. Craft a direct, conversational, natural response that moves them toward agreeing to see a free website preview mockup or booking a quick chat."
        )

    messages = [{"role": "system", "content": context_prompt}]

    # Append recent conversation history
    if conversation_history:
        for entry in conversation_history[-8:]:
            role = entry.get("role") or ("assistant" if entry.get("sender") == "agent" else "user")
            content = entry.get("content") or entry.get("text") or ""
            if content:
                messages.append({"role": role, "content": content})

    if business_info.get("extra_system_reminder"):
        messages.append({"role": "system", "content": str(business_info["extra_system_reminder"])})

    # Append latest incoming message
    messages.append({"role": "user", "content": incoming_message})

    try:
        if provider == "gemini":
            try:
                from google import genai
                client = genai.Client(api_key=key)
                prompt_full = f"{context_prompt}\n\nUser Question: {incoming_message}"
                resp = client.models.generate_content(
                    model="gemini-1.5-flash",
                    contents=prompt_full
                )
                if resp and resp.text:
                    return True, resp.text.strip()
            except Exception as e:
                logger.error("Gemini chatbot error: %s", e)

        elif provider == "openai":
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {key.strip()}", "Content-Type": "application/json"},
                    json={
                        "model": "gpt-4o-mini",
                        "messages": messages,
                        "temperature": 0.7,
                        "max_tokens": 400
                    }
                )
                if resp.status_code == 200:
                    data = resp.json()
                    return True, data.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
                if business_info.get("is_public_widget"):
                    return True, build_multilingual_grounded_reply(incoming_message)
                return False, f"OpenAI Error {resp.status_code}: {resp.text[:200]}"

        elif provider == "openrouter":
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers={"Authorization": f"Bearer {key.strip()}", "Content-Type": "application/json"},
                    json={
                        "model": "meta-llama/llama-3.3-70b-instruct",
                        "messages": messages,
                        "temperature": 0.7,
                        "max_tokens": 400
                    }
                )
                if resp.status_code == 200:
                    data = resp.json()
                    return True, data.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
                if business_info.get("is_public_widget"):
                    return True, build_multilingual_grounded_reply(incoming_message)
                return False, f"OpenRouter Error {resp.status_code}: {resp.text[:200]}"

        # Default Groq provider
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                GROQ_API_URL,
                headers={
                    "Authorization": f"Bearer {key.strip()}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": target_model,
                    "messages": messages,
                    "temperature": 0.7,
                    "max_tokens": 400
                }
            )

            if resp.status_code == 200:
                data = resp.json()
                reply_text = data.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
                return True, reply_text
            else:
                logger.warning(f"AI API returned {resp.status_code}: {resp.text[:120]}. Activating HAR multilingual knowledge fallback.")
                fallback = build_multilingual_grounded_reply(incoming_message)
                return True, fallback
    except Exception as e:
        logger.warning(f"AI generation notice: {e}. Using multilingual fallback.")
        fallback = build_multilingual_grounded_reply(incoming_message)
        return True, fallback

def build_multilingual_grounded_reply(incoming_message: str) -> str:
    """
    Produces authentic, grounded responses in the visitor's exact language
    (Urdu, Arabic, Hindi, Spanish, French, German, Turkish, Roman Urdu, or English).
    """
    from app.services.whatsapp_dispatcher import detect_text_language
    lang = detect_text_language(incoming_message)
    
    if lang == "ur":
        # Check if Roman Urdu (Latin script) or Arabic/Persian script
        if any(ord(c) > 127 for c in incoming_message):
            return (
                f"السلام علیکم! {settings.BUSINESS_NAME} (بانی: {settings.BUSINESS_OWNER}) میں خوش آمدید۔\n\n"
                f"ہماری پیشہ ورانہ ویب سائٹ ڈویلپمنٹ صرف $80 سے شروع ہوتی ہے (تمام پلانز میں ہوسٹنگ فیس شامل نہیں، کلائنٹ ہوسٹنگ فراہم کرتا ہے اور ہم مکمل سیٹ اپ مفت کرتے ہیں)!\n"
                f"• سمارٹ AI چیٹ بوٹس: $120 سے\n"
                f"• خودکار AI ایجنٹس: $180 سے\n"
                f"• AI وائس کالنگ ایجنٹس: $250 سے\n"
                f"• خصوصی آفر: ملٹی سروس بنڈلز پر 25% تک رعایت!\n\n"
                f"کیا آپ بانی {settings.BUSINESS_OWNER} کے ساتھ گوگل میٹ پر تفصیلی مشاورتی میٹنگ شیڈول کرنا چاہتے ہیں؟"
            )
        else:
            return (
                f"Salam! {settings.BUSINESS_NAME} (Founder: {settings.BUSINESS_OWNER}) me khushamdeed.\n\n"
                f"Hamari custom website development sirf $80 se start hoti hai (sab plans me hosting client ki hoti hai, deployment aur setup hum free karte hain)!\n"
                f"• AI Chatbots: $120 se\n"
                f"• Autonomous AI Agents: $180 se\n"
                f"• AI Voice Calling Agents: $250 se\n"
                f"• Special Offer: 4-service bundle par 25% OFF!\n\n"
                f"{settings.BUSINESS_OWNER} ke sath Google Meet call schedule karne ke liye Book Meeting button click karein."
            )
    elif lang == "ar":
        return (
            f"مرحباً بك في {settings.BUSINESS_NAME} (المؤسس وكبير مهندسي البرمجيات: {settings.BUSINESS_OWNER}).\n\n"
            f"تبدأ خدماتنا لتطوير المواقع الاحترافية من 80 دولاراً فقط (جميع الخطط تستثني تكلفة الاستضافة، حيث نوفر الإعداد والنشر الكامل مجاناً)!\n"
            f"• روبوتات الدردشة الذكية بالذكاء الاصطناعي: تبدأ من 120$\n"
            f"• وكلاء الأتمتة الذاتية: تبدأ من 180$\n"
            f"• وكلاء المكالمات الصوتية بالذكاء الاصطناعي: تبدأ من 250$\n"
            f"• خصم خاص على الباقات المتعددة: يصل إلى 25% خصم شامل!\n\n"
            f"هل تود حجز جلسة استشارية مباشرة عبر Google Meet مع {settings.BUSINESS_OWNER}؟"
        )
    elif lang == "es":
        return (
            f"¡Hola! Bienvenido a {settings.BUSINESS_NAME}, fundada y dirigida por {settings.BUSINESS_OWNER}.\n\n"
            f"Nuestro desarrollo de sitios web de alto rendimiento comienza desde solo $80 (todos los planes excluyen costos de hosting; configuramos y desplegamos todo gratis en su hosting preferido).\n"
            f"• Chatbots con IA: desde $120\n"
            f"• Agentes Autónomos de IA: desde $180\n"
            f"• Agentes de Llamadas de Voz con IA: desde $250\n"
            f"• Descuento Especial: ¡Hasta un 25% de DESCUENTO en paquetes multi-servicio!\n\n"
            f"¿Le gustaría agendar una reunión personalizada por Google Meet con {settings.BUSINESS_OWNER}?"
        )
    elif lang == "fr":
        return (
            f"Bonjour ! Bienvenue chez {settings.BUSINESS_NAME}, fondée et dirigée par {settings.BUSINESS_OWNER}.\n\n"
            f"Notre service de conception de sites web haute conversion commence à seulement 80 $ (tous nos forfaits excluent les frais d'hébergement ; nous gérons gratuitement l'installation et le déploiement sur votre hébergeur).\n"
            f"• Chatbots IA Intelligents : à partir de 120 $\n"
            f"• Agents Autonomes IA : à partir de 180 $\n"
            f"• Agents d'Appels Vocaux IA : à partir de 250 $\n"
            f"• Offre Spéciale : jusqu'à 25% de réduction sur les suites multi-services !\n\n"
            f"Souhaitez-vous planifier une consultation Google Meet avec {settings.BUSINESS_OWNER} ?"
        )
    elif lang == "de":
        return (
            f"Hallo! Willkommen bei {settings.BUSINESS_NAME}, gegründet von {settings.BUSINESS_OWNER}.\n\n"
            f"Unsere maßgeschneiderte Website-Entwicklung beginnt bei nur 80 $ (alle Tarife zzgl. Hosting-Kosten; wir übernehmen die vollständige Bereitstellung kostenlos auf Ihrem bevorzugten Hoster).\n"
            f"• KI-Chatbots: ab 120 $\n"
            f"• Autonome KI-Agenten: ab 180 $\n"
            f"• KI-Sprachanruf-Agenten: ab 250 $\n"
            f"• Bundle-Rabatte: Bis zu 25% Rabatt auf Komplettpakete!\n\n"
            f"Möchten Sie ein direktes Google Meet-Beratungsgespräch mit {settings.BUSINESS_OWNER} vereinbaren?"
        )
    elif lang == "tr":
        return (
            f"Merhaba! {settings.BUSINESS_OWNER} liderliğindeki {settings.BUSINESS_NAME}'e hoş geldiniz.\n\n"
            f"Yüksek dönüşümlü web sitesi geliştirme paketlerimiz sadece 80$'dan başlamaktadır (tüm planlarda hosting hariçtir; tercih ettiğiniz sunucuya kurulumu ücretsiz yapıyoruz).\n"
            f"• Akıllı Yapay Zeka Chatbotları: 120$'dan başlayan fiyatlarla\n"
            f"• Otonom Yapay Zeka Ajanları: 180$'dan başlayan fiyatlarla\n"
            f"• Yapay Zeka Sesli Çağrı Ajanları: 250$'dan başlayan fiyatlarla\n"
            f"• Özel Paket İndirimi: Çoklu hizmet paketlerinde %25'e varan indirim!\n\n"
            f"{settings.BUSINESS_OWNER} ile doğrudan Google Meet görüşmesi planlamak ister misiniz?"
        )
    elif lang == "hi":
        return (
            f"नमस्ते! {settings.BUSINESS_NAME} (संस्थापक: {settings.BUSINESS_OWNER}) में आपका स्वागत है।\n\n"
            f"हमारी उच्च-रूपांतरण वेबसाइट डेवलपमेंट योजनाएं केवल $80 से शुरू होती हैं (सभी योजनाओं में होस्टिंग लागत शामिल नहीं है; हम आपके चुने हुए होस्टिंग पर मुफ्त सेटअप करते हैं)!\n"
            f"• स्मार्ट AI चैटबॉट्स: $120 से\n"
            f"• स्वायत्त AI एजेंट्स: $180 से\n"
            f"• AI कॉलिंग वॉइस एजेंट्स: $250 से\n"
            f"• विशेष ऑफर: मल्टी-सर्विस बंडलों पर 25% तक की छूट!\n\n"
            f"क्या आप {settings.BUSINESS_OWNER} के साथ Google Meet कंसल्टेशन बुक करना चाहेंगे?"
        )
    else:
        # Default English
        return (
            f"Hello! Welcome to {settings.BUSINESS_NAME}, founded by {settings.BUSINESS_OWNER} ({settings.OWNER_TITLES}).\n\n"
            f"Our high-converting website development plans start from just $80! "
            f"(All plans exclude hosting costs; clients provide their preferred host/domain and we deploy everything for free).\n"
            f"• AI Chatbots: Starting from $120\n"
            f"• Autonomous AI Agents: Starting from $180\n"
            f"• AI Calling Voice Agents: Starting from $250\n"
            f"• Special Offer: Up to 25% OFF on multi-service bundle suites!\n\n"
            f"Would you like to schedule a quick 1-on-1 strategy call with {settings.BUSINESS_OWNER} on Google Meet?"
        )

# Alias for clean modular imports
generate_chat_reply = generate_groq_whatsapp_reply

async def generate_groq_dynamic_pitch(
    business_info: Dict[str, Any],
    pitch_style: str = "consultative",
    api_key: Optional[str] = None,
    model: Optional[str] = None
) -> Tuple[bool, str]:
    """
    Use Groq or active AI key to generate a personalized first outreach pitch.
    """
    key, provider = resolve_active_ai_key(api_key)
    if not key:
        return False, "AI API key not configured."

    target_model = normalize_groq_model(model)

    biz_name = business_info.get("name") or "Business"
    city = business_info.get("city") or "your area"
    niche = business_info.get("category_name") or "Service"
    country = business_info.get("country_name") or ""
    rating = business_info.get("rating", 0.0)
    reviews = business_info.get("review_count", 0)
    opp_summary = business_info.get("opportunity_summary") or ""

    style_instruction = {
        "consultative": "Warm, consultative, complimentary about their Google rating, highlighting missed revenue from not having an official website.",
        "direct": "Concise, punchy, value-first proposal offering a free website mockup demo.",
        "competitive": "Focus on how competitors in their city with websites are winning local search customers that should be going to them."
    }.get(pitch_style, "Warm, consultative and professional.")

    prompt = (
        f"Write a personalized, high-converting cold outreach message for WhatsApp from '{settings.BUSINESS_NAME}' (led by {settings.BUSINESS_OWNER}) "
        f"to the owner of '{biz_name}', a {niche} in {city}, {country}. They have a {rating}★ rating ({reviews} Google reviews) but have NO official website.\n"
        f"Opportunity insight: {opp_summary}\n\n"
        f"Style: {style_instruction}\n"
        f"Rules:\n"
        f"- Format specifically for WhatsApp (emojis, short readable paragraphs, bullet points)\n"
        f"- Mention you represent HAR Web Solutions\n"
        f"- Highlight that website development packages start from only $80 (all plans exclude hosting)\n"
        f"- Offer to show them a free custom mockup preview of their future website\n"
        f"- Maximum 140 words."
    )

    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            resp = await client.post(
                GROQ_API_URL,
                headers={
                    "Authorization": f"Bearer {key.strip()}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": target_model,
                    "messages": [
                        {"role": "system", "content": "You are a master digital agency copywriter crafting high-converting WhatsApp outreach messages."},
                        {"role": "user", "content": prompt}
                    ],
                    "temperature": 0.75,
                    "max_tokens": 300
                }
            )

            if resp.status_code == 200:
                data = resp.json()
                pitch = data.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
                return True, pitch
            else:
                return False, f"Groq Error: {resp.text[:200]}"
    except Exception as e:
        return False, f"Failed to generate pitch with Groq: {str(e)}"

