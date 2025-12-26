"""
Azure OpenAI client configuration.

This module provides a singleton Azure OpenAI client instance for the application,
following the same pattern as cosmos.py. The client is initialized once at module
import time and reused across all function invocations.
"""

import logging

from lib.creds import get_secret

OpenAIClient = None
OPENAI_DEPLOYMENT = get_secret("AzureOpenAIDeployment", "gpt-35-turbo")

try:
    # Import inside try so incompatible deps don't crash import-time
    from openai import AzureOpenAI

    api_key = get_secret("AzureOpenAIKey")
    api_version = get_secret("AzureOpenAIApiVersion", "2024-02-15-preview")
    azure_endpoint = get_secret("AzureOpenAIEndpoint")

    print(f"[OpenAI Init] Endpoint: {azure_endpoint}, Deployment: {OPENAI_DEPLOYMENT}")
    print(f"[OpenAI Init] API Key present: {bool(api_key)}, API Version: {api_version}")

    if not api_key:
        raise ValueError("AzureOpenAIKey is missing")
    if not azure_endpoint:
        raise ValueError("AzureOpenAIEndpoint is missing")

    OpenAIClient = AzureOpenAI(
        api_key=api_key,
        api_version=api_version,
        azure_endpoint=azure_endpoint,
    )
    print("[OpenAI Init] Client initialized successfully")
    logging.info("Azure OpenAI client initialized successfully")
except Exception as e:
    print(f"[OpenAI Init] FAILED: {e}")
    import traceback

    traceback.print_exc()
    logging.error(f"AzureOpenAI client init failed: {e}", exc_info=True)
    OpenAIClient = None
