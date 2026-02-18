import os
import json
import logging
import requests

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Using Google Gemini Flash — 100% FREE tier (no credit card required)
# Free limits: 1,500 requests/day, 1M tokens/day — more than enough
# Get your free key at: https://aistudio.google.com/apikey
# ---------------------------------------------------------------------------

GEMINI_API_URL = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "gemini-2.0-flash:generateContent"
)

CLASSIFY_PROMPT = """You are a support ticket classification system. Given a support ticket description, you must classify it into a category and priority level.

Categories:
- billing: Payment issues, invoices, charges, refunds, subscriptions
- technical: Bugs, errors, crashes, performance issues, integrations
- account: Login, password, permissions, profile, access
- general: Everything else that doesn't fit the above

Priority levels:
- critical: System down, data loss, security breach, complete blocker for business
- high: Major feature broken, significant impact on work, urgent deadline
- medium: Feature partially working, workaround exists, moderate impact
- low: Minor issue, cosmetic problem, feature request, nice-to-have

Respond ONLY with a valid JSON object in this exact format, no other text, no markdown:
{"category": "<one of: billing, technical, account, general>", "priority": "<one of: low, medium, high, critical>"}

Ticket description:
"""


def classify_ticket(description: str) -> dict:
    """
    Calls Google Gemini Flash (free tier) to classify a support ticket.
    The API key is read ONLY from the environment variable GEMINI_API_KEY.
    It is never hardcoded and never included in submitted code.
    Falls back gracefully — ticket submission always works without it.
    """
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()

    if not api_key or api_key in ("your_gemini_api_key_here", ""):
        logger.warning("GEMINI_API_KEY not set — skipping LLM classification")
        return {}

    try:
        response = requests.post(
            GEMINI_API_URL,
            params={"key": api_key},
            json={
                "contents": [
                    {"parts": [{"text": CLASSIFY_PROMPT + description}]}
                ],
                "generationConfig": {
                    "maxOutputTokens": 60,   # tiny response = nearly zero cost
                    "temperature": 0.1,       # low temp = consistent JSON output
                },
            },
            timeout=10,  # never hang the form submission
        )
        response.raise_for_status()
        raw = (
            response.json()["candidates"][0]["content"]["parts"][0]["text"]
            .strip()
            .strip("```json")
            .strip("```")
            .strip()
        )
        return _parse_llm_response(raw)

    except requests.exceptions.Timeout:
        logger.warning("Gemini API timed out — continuing without suggestion")
        return {}
    except Exception as e:
        logger.error(f"LLM classification failed: {e}")
        return {}


def _parse_llm_response(raw: str) -> dict:
    valid_categories = {"billing", "technical", "account", "general"}
    valid_priorities = {"low", "medium", "high", "critical"}

    data = json.loads(raw)
    category = data.get("category", "").lower()
    priority = data.get("priority", "").lower()

    if category not in valid_categories or priority not in valid_priorities:
        raise ValueError(f"Invalid LLM response values: {data}")

    return {
        "suggested_category": category,
        "suggested_priority": priority,
    }
