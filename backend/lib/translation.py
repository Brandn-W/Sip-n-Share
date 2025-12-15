import uuid

from lib.creds import get_secret

supported_languages = ["en", "es", "cy", "ta", "zh-Hans", "ar"]
translation_params = {"api-version": "3.0", "to": supported_languages}

translation_headers = {
    "Ocp-Apim-Subscription-Key": get_secret("TranslationKey", "translation-key"),
    "Ocp-Apim-Subscription-Region": get_secret(
        "TranslationLocation", "translation-location"
    ),
    "Content-type": "application/json",
    "X-ClientTraceId": str(uuid.uuid4()),
}
