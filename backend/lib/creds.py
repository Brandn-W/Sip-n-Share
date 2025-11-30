import json
import os
from pathlib import Path
from typing import Optional


def get_secret(key: str, default: Optional[str] = None) -> Optional[str]:
    """
    Get a secret/configuration value from function app
    environment variables or local.settings.json.

    In production (Azure Functions): reads from environment variables using os.getenv
    In local development: reads from environment variables (populated by func start)
                          or falls back to local.settings.json for standalone testing

    Args:
        key: The name of the secret/configuration value to retrieve
        default: Default value to return if the key is not found

    Returns:
        The secret value as a string, or the default value if not found
    """
    env_value = os.getenv(key)
    if env_value is not None:
        return env_value

    # Fall back to local.settings.json for standalone testing
    backend_dir = Path(__file__).parent.parent
    local_settings_path = backend_dir / "local.settings.json"

    if local_settings_path.exists():
        try:
            with open(local_settings_path, "r") as f:
                settings = json.load(f)
                values = settings.get("Values", {})
                return values.get(key, default)
        except (json.JSONDecodeError, IOError) as e:
            print(f"Warning: Could not read local.settings.json: {e}")
            return default

    return default
