import logging
import urllib.parse
import webbrowser
import requests

class InternetAssistant:
    def __init__(self):
        self.logger = logging.getLogger("JARVIS.Internet")

    def search_google(self, query):
        """Launches Google search in browser."""
        self.logger.info(f"Searching Google for: '{query}'")
        try:
            url = f"https://www.google.com/search?q={urllib.parse.quote(query)}"
            webbrowser.open(url)
            return True, f"Google search results launched for '{query}'."
        except Exception as e:
            self.logger.error(f"Google search launch failed: {e}")
            return False, f"Could not perform Google search: {e}"

    def search_youtube(self, query):
        """Launches YouTube search in browser."""
        self.logger.info(f"Searching YouTube for: '{query}'")
        try:
            url = f"https://www.youtube.com/results?search_query={urllib.parse.quote(query)}"
            webbrowser.open(url)
            return True, f"YouTube search results launched for '{query}'."
        except Exception as e:
            self.logger.error(f"YouTube search launch failed: {e}")
            return False, f"Could not perform YouTube search: {e}"

    def get_weather(self, location="London"):
        """Fetches weather coordinates using a free open API."""
        self.logger.info(f"Fetching weather for: '{location}'")
        try:
            # We use openwtm API or wttr.in format to avoid api keys requirements
            url = f"https://wttr.in/{urllib.parse.quote(location)}?format=j1"
            res = requests.get(url, timeout=5)
            if res.status_code == 200:
                data = res.json()
                current = data["current_condition"][0]
                temp_c = current["temp_C"]
                desc = current["weatherDesc"][0]["value"]
                humidity = current["humidity"]
                wind = current["windspeedKmph"]
                return True, {
                    "location": location,
                    "temperature": f"{temp_c}°C",
                    "description": desc,
                    "humidity": f"{humidity}%",
                    "wind": f"{wind} km/h"
                }
            return False, "Could not reach weather service."
        except Exception as e:
            self.logger.error(f"Weather lookup error: {e}")
            # Try plain text fallback
            try:
                text_res = requests.get(f"https://wttr.in/{urllib.parse.quote(location)}?format=3", timeout=5)
                if text_res.status_code == 200:
                    return True, {"text": text_res.text.strip()}
            except:
                pass
            return False, f"Weather fetching error: {e}"

    def get_news_headlines(self):
        """Fetches current global or technical headlines."""
        self.logger.info("Fetching news headlines...")
        try:
            # RSS to JSON feed for standard news parsing without keys
            url = "https://api.rss2json.com/v1/api.json?rss_url=https://news.google.com/rss"
            res = requests.get(url, timeout=5)
            if res.status_code == 200:
                items = res.json().get("items", [])
                headlines = []
                for item in items[:5]:  # Get top 5 articles
                    headlines.append({
                        "title": item["title"],
                        "source": item.get("author", "Google News"),
                        "link": item["link"]
                    })
                return True, headlines
            return False, "Could not fetch headlines."
        except Exception as e:
            self.logger.error(f"News fetch error: {e}")
            return False, f"Failed to retrieve news: {e}"

    def translate_text(self, text, target_lang="es"):
        """Translates text using free MyMemory Translation API."""
        self.logger.info(f"Translating text to language '{target_lang}'")
        try:
            url = f"https://api.mymemory.translated.net/get?q={urllib.parse.quote(text)}&langpair=en|{target_lang}"
            res = requests.get(url, timeout=5)
            if res.status_code == 200:
                translated = res.json().get("responseData", {}).get("translatedText")
                return True, translated
            return False, "Translation engine was unreachable."
        except Exception as e:
            self.logger.error(f"Translation failed: {e}")
            return False, f"Translation error: {e}"
