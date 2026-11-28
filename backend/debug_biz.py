import asyncio
from playwright.async_api import async_playwright

async def test_biz():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            locale="en-US"
        )
        page = await context.new_page()
        url = "https://www.google.com/maps/search/Brooklyn+SolarWorks+New+York?hl=en"
        print(f"Navigating: {url}")
        await page.goto(url, wait_until="domcontentloaded", timeout=30000)
        await page.wait_for_timeout(3000)

        main_pane = await page.query_selector('div[role="main"]')
        main_text = await main_pane.inner_text() if main_pane else ""
        print("Main pane lines sample (first 25):")
        for l in main_text.splitlines()[:25]:
            if l.strip():
                print(f"  {l.strip()}")

        # Look for all links in main_pane
        links = await page.query_selector_all('div[role="main"] a[href]')
        print(f"\nTotal links in main pane: {len(links)}")
        for link in links:
            href = await link.get_attribute("href")
            label = await link.get_attribute("aria-label")
            text = (await link.inner_text()).strip()
            item_id = await link.get_attribute("data-item-id")
            if any(k in (href or "") for k in ["http", "www"]) and not any(k in (href or "") for k in ["google.com", "gstatic.com"]):
                print(f"  EXTERNAL LINK: href={href} | label={label} | text={text} | item_id={item_id}")

        auth = await page.query_selector('a[data-item-id="authority"], a[aria-label*="website" i]')
        print(f"\nquery_selector('a[data-item-id=\"authority\"...'): {await auth.get_attribute('href') if auth else None}")
        print(f"'Add website' in main_text: {'Add website' in main_text}")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(test_biz())

