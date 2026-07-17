"""AI-powered compatibility analysis service.

Sends the profile document and requirement document text to an
OpenAI-compatible chat completions endpoint and parses a structured
JSON verdict back out of the response.
"""

import json
import logging
import time

import requests
from django.conf import settings

logger = logging.getLogger(__name__)

VALID_VERDICTS = {"Qualified", "Almost There", "Not Yet"}

SYSTEM_PROMPT = """You are an analysis engine that compares two documents:
a Profile Document (describing a person's or entity's background,
skills, and experience) and a Requirement Document (describing what is
needed for a particular opportunity, project, or use case).

Carefully compare the two documents across these dimensions:
- Technical skills
- Experience level
- Technologies used
- Tools and platforms
- Domain knowledge
- Any other explicitly required capabilities

Based on the overall alignment between the two documents, produce a
verdict and exactly three short, concrete reasons that justify it.

You must respond with ONLY a single JSON object and nothing else - no
markdown fences, no commentary, no preamble. The JSON object must have
exactly this shape:

{
  "verdict": "Qualified" | "Almost There" | "Not Yet",
  "reasons": ["reason one", "reason two", "reason three"]
}

Rules for the verdict:
- "Qualified": strong alignment across most required dimensions.
- "Almost There": partial alignment, with some clear gaps.
- "Not Yet": significant misalignment or missing core requirements.

Rules for the reasons:
- Exactly 3 reasons.
- Each reason must be a single concise sentence (under 25 words).
- Reasons must be specific to the content of the two documents, not generic.
- Do not repeat the verdict word-for-word inside the reasons.
"""

USER_PROMPT_TEMPLATE = """PROFILE DOCUMENT:
\"\"\"
{profile_text}
\"\"\"

REQUIREMENT DOCUMENT:
\"\"\"
{requirement_text}
\"\"\"

Analyze the alignment between the Profile Document and the Requirement
Document and respond with the JSON object described in your instructions.
"""

# Defensive cap so we never send a runaway prompt to the API.
MAX_CHARS_PER_DOCUMENT = 12000


class AIServiceError(Exception):
    """Raised when the AI analysis could not be completed."""


def analyze_compatibility(profile_text: str, requirement_text: str) -> dict:
    """Run the AI compatibility analysis and return a validated dict:

        {"verdict": str, "reasons": [str, str, str]}

    Raises AIServiceError if the analysis cannot be completed after
    retries, or if the model's response cannot be parsed into the
    expected structure.
    """
    if not settings.AI_API_KEY:
        raise AIServiceError(
            "AI service is not configured. Set the AI_API_KEY environment variable."
        )

    payload = {
        "model": settings.AI_MODEL,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": USER_PROMPT_TEMPLATE.format(
                    profile_text=profile_text[:MAX_CHARS_PER_DOCUMENT],
                    requirement_text=requirement_text[:MAX_CHARS_PER_DOCUMENT],
                ),
            },
        ],
        "temperature": 0.2,
        "response_format": {"type": "json_object"},
    }

    headers = {
        "Authorization": f"Bearer {settings.AI_API_KEY}",
        "Content-Type": "application/json",
    }

    url = f"{settings.AI_API_BASE_URL.rstrip('/')}/chat/completions"

    last_error = None
    for attempt in range(1, settings.AI_MAX_RETRIES + 1):
        try:
            response = requests.post(
                url, headers=headers, json=payload, timeout=settings.AI_REQUEST_TIMEOUT
            )
            if response.status_code == 429 or response.status_code >= 500:
                # Retryable server-side / rate-limit errors.
                raise _RetryableError(
                    f"AI provider returned status {response.status_code}"
                )
            response.raise_for_status()
            data = response.json()
            raw_content = data["choices"][0]["message"]["content"]
            return _parse_and_validate(raw_content)

        except _RetryableError as exc:
            last_error = exc
            logger.warning("AI request attempt %s failed (retryable): %s", attempt, exc)
        except requests.RequestException as exc:
            last_error = exc
            logger.warning("AI request attempt %s failed: %s", attempt, exc)
        except (KeyError, IndexError, json.JSONDecodeError) as exc:
            last_error = exc
            logger.warning("AI response attempt %s malformed: %s", attempt, exc)

        if attempt < settings.AI_MAX_RETRIES:
            time.sleep(min(2 ** (attempt - 1), 8))

    raise AIServiceError(f"AI analysis failed after {settings.AI_MAX_RETRIES} attempts: {last_error}")


class _RetryableError(Exception):
    pass


def _parse_and_validate(raw_content: str) -> dict:
    cleaned = raw_content.strip()

    # Defensive cleanup in case the model wraps the JSON in markdown fences
    # despite instructions not to.
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        if cleaned.lower().startswith("json"):
            cleaned = cleaned[4:]
        cleaned = cleaned.strip()

    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise AIServiceError(f"AI response was not valid JSON: {exc}") from exc

    verdict = parsed.get("verdict")
    reasons = parsed.get("reasons")

    if verdict not in VALID_VERDICTS:
        raise AIServiceError(f"AI response contained an unexpected verdict: {verdict!r}")

    if not isinstance(reasons, list) or len(reasons) != 3 or not all(
        isinstance(r, str) and r.strip() for r in reasons
    ):
        raise AIServiceError("AI response did not contain exactly three valid reasons.")

    return {"verdict": verdict, "reasons": [r.strip() for r in reasons]}
