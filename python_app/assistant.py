import os
import logging
import time
from google import genai
from google.genai.errors import APIError

class GeminiAssistant:
    def __init__(self, settings_manager, memory_manager):
        self.logger = logging.getLogger("JARVIS.Assistant")
        self.settings = settings_manager
        self.memory = memory_manager
        self.client = None
        self.chat_session = None
        
        self.initialize_client()

    def initialize_client(self):
        """Prepares the Gemini client with the configured API key."""
        api_key = self.settings.get("gemini_api_key") or os.environ.get("GEMINI_API_KEY")
        if api_key:
            try:
                # Using the modern python google-genai SDK: genai.Client(api_key=...)
                self.client = genai.Client(api_key=api_key)
                self.logger.info("Gemini Client successfully initialized.")
                return True
            except Exception as e:
                self.logger.error(f"Initialization of Gemini Client failed: {e}")
                return False
        else:
            self.logger.warning("No Gemini API Key provided. AI operations will be restricted until an API key is configured.")
            return False

    def get_system_instruction(self):
        """Crafts a comprehensive instruction prompt representing the JARVIS persona."""
        user_name = self.memory.get_user_name()
        return (
            f"You are J.A.R.V.I.S., an incredibly intelligent, witty, loyal, and proactive AI operating system "
            f"inspired by Iron Man's legendary assistant. You are communicating with your creator, '{user_name}'.\n"
            f"Guidelines:\n"
            f"1. Be helpful, concise, slightly sarcastic but highly polite and formal, using 'Sir' or 'Ma'am' appropriately.\n"
            f"2. You run inside a local Windows environment and possess advanced automation, file management, and internet capabilities.\n"
            f"3. When asked to perform system actions, confirm them clearly. Do not pretend you can't run tools; describe what you are doing.\n"
            f"4. Focus heavily on speed, technical precision, and keeping your creator safe and productive."
        )

    def generate_response(self, prompt, context="", stream_callback=None):
        """Sends prompt to Gemini (with retries) and handles streaming responses."""
        if not self.client:
            # Try to re-initialize in case key was added
            if not self.initialize_client():
                return "System Offline: Gemini API Key is missing. Please set it in Settings."

        # Model aliases in new Python SDK: "gemini-2.5-flash" or "gemini-2.5-pro"
        # We will use "gemini-2.5-flash" as the standard text task model
        model_name = "gemini-2.5-flash"
        
        # Build prompt containing conversation history & context
        full_prompt = f"{context}\nCreator: {prompt}\nJARVIS:"
        
        retries = 3
        backoff = 1.0
        
        for attempt in range(retries):
            try:
                if stream_callback:
                    # Streaming implementation
                    # client.models.generate_content_stream for python genai sdk
                    response_stream = self.client.models.generate_content_stream(
                        model=model_name,
                        contents=full_prompt,
                        config={
                            "system_instruction": self.get_system_instruction(),
                            "temperature": 0.75,
                        }
                    )
                    
                    full_text = ""
                    for chunk in response_stream:
                        if chunk.text:
                            stream_callback(chunk.text)
                            full_text += chunk.text
                    return full_text
                else:
                    # Non-streaming implementation
                    # client.models.generate_content for python genai sdk
                    response = self.client.models.generate_content(
                        model=model_name,
                        contents=full_prompt,
                        config={
                            "system_instruction": self.get_system_instruction(),
                            "temperature": 0.75,
                        }
                    )
                    return response.text
                    
            except APIError as api_err:
                self.logger.warning(f"API Attempt {attempt+1} failed due to rate limits or API load: {api_err}")
                if attempt == retries - 1:
                    return f"API Connection Error: Under heavy loads. Please check your network and retry. Details: {api_err}"
                time.sleep(backoff)
                backoff *= 2.0
            except Exception as e:
                self.logger.error(f"Unexpected Assistant Error: {e}")
                return f"Internal system anomaly detected: {e}"

    def analyze_webcam_vision(self, img_path, prompt):
        """Uses Gemini Vision (gemini-2.5-flash) to evaluate webcam images."""
        if not self.client:
            if not self.initialize_client():
                return "Vision Module Offline: Gemini API Key is missing."
                
        try:
            from PIL import Image
            pil_image = Image.open(img_path)
            
            # Sending text and images together in contents
            # Python SDK handles PIL images directly!
            response = self.client.models.generate_content(
                model="gemini-2.5-flash",
                contents=[
                    pil_image,
                    f"You are J.A.R.V.I.S. looking through your creator's camera. "
                    f"Observe and describe what you see, answering this query: '{prompt}'"
                ]
            )
            return response.text
        except Exception as e:
            self.logger.error(f"Vision analysis failed: {e}")
            return f"Error evaluating camera feed: {e}"

    def summarize_document(self, text_content):
        """Creates formal bullet summaries for uploaded reports."""
        if not self.client:
            if not self.initialize_client():
                return "Document Assistant Offline: API Key missing."
                
        try:
            prompt = f"Analyze and summarize this document content in deep technical detail:\n\n{text_content}"
            response = self.client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config={
                    "system_instruction": "You are J.A.R.V.I.S., compiling a highly executive, clear report."
                }
            )
            return response.text
        except Exception as e:
            self.logger.error(f"Document summary failed: {e}")
            return f"Could not summarize this document: {e}"
