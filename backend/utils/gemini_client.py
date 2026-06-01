from google import genai
from django.conf import settings

def get_gemini_client():
    """Creates a configured Google Gen AI client for Gemini Developer API."""
    return genai.Client(api_key=settings.GEMINI_API_KEY)

def gemini_prompt(prompt: str, model_name="gemini-2.5-flash") -> str:
    """
    Sends a prompt to Gemini and returns the generated text.
    Handles exceptions gracefully to prevent breaking the application.
    """
    try:
        with get_gemini_client() as client:
            response = client.models.generate_content(model=model_name, contents=prompt)
        return (response.text or "").strip()
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return ""
