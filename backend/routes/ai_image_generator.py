"""
Azure Function for AI-powered drink image generation.

This endpoint uses FLUX.2-pro to generate images for cocktail recipes
based on drink title and description.
"""

import base64
import json
import logging
import uuid

import azure.functions as func
import requests

from lib.blob_client import get_blob_client
from lib.creds import get_secret

bp = func.Blueprint()

# FLUX.2-pro endpoint configuration (loaded from settings)
FLUX_ENDPOINT = get_secret("AzureOpenAIImageEndpoint", "")
FLUX_API_VERSION = get_secret("AzureOpenAIImageApiVersion", "preview")


def build_image_prompt(drink_title: str, description: str) -> str:
    """
    Build the prompt for image generation from drink details.

    Args:
        drink_title: Name of the drink
        description: Description of the drink

    Returns:
        Formatted prompt for image generation
    """
    # Create a descriptive prompt for the image generation model
    prompt = f"""A professional, high-quality photograph of a {drink_title}. {description}.
The drink should be beautifully presented in an appropriate glass with garnishes and ice as needed.
Full view of the drink with negative space around it, centered composition, studio lighting,
vibrant colors, appetizing presentation, commercial photography style, 4K quality.
The drink should fill about 60-70% of the frame with clear background space."""

    return prompt


def upload_generated_image_to_blob(image_data: bytes, drink_title: str) -> str:
    """
    Upload generated image to Azure Blob Storage.

    Args:
        image_data: Binary image data
        drink_title: Name of the drink (used in filename)

    Returns:
        URL of the uploaded image
    """
    try:
        blob_client = get_blob_client()
        container_name = "images"

        # Generate unique filename
        safe_title = "".join(
            c for c in drink_title if c.isalnum() or c in (" ", "-", "_")
        ).strip()
        safe_title = safe_title.replace(" ", "_")[:50]  # Limit length
        blob_name = f"ai-generated/{safe_title}_{uuid.uuid4()}.png"

        # Get or create container
        container_client = blob_client.get_container_client(container_name)
        try:
            container_client.create_container()
        except Exception:
            pass  # Container already exists

        # Upload blob
        blob = container_client.get_blob_client(blob_name)
        blob.upload_blob(image_data, content_type="image/png", overwrite=True)

        return blob.url
    except Exception as e:
        logging.error(f"Failed to upload image to blob storage: {e}")
        raise


@bp.route(
    route="api/ai/upload-image",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def upload_image(req: func.HttpRequest) -> func.HttpResponse:
    """
    Upload a base64 encoded image to Azure Blob Storage.

    Request Body:
        {
            "imageData": str (base64 encoded image data),
            "drinkTitle": str (name of the drink)
        }

    Returns:
        HTTP 200: {result: true, msg: "OK", imageUrl: str}
        HTTP 400: {result: false, msg: error_message}
        HTTP 500: {result: false, msg: exception_message}
    """
    try:
        req_body = req.get_json()

        # Validate required fields
        if "imageData" not in req_body or "drinkTitle" not in req_body:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Missing 'imageData' or 'drinkTitle'"}
                ),
                mimetype="application/json",
                status_code=400,
            )

        image_b64 = req_body["imageData"]
        drink_title = req_body["drinkTitle"]

        # Decode and upload to blob storage
        image_data = base64.b64decode(image_b64)
        image_url = upload_generated_image_to_blob(image_data, drink_title)
        logging.info(f"Image uploaded to blob: {image_url}")

        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK", "imageUrl": image_url}),
            mimetype="application/json",
        )

    except Exception as e:
        logging.error(f"Error uploading image: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )


@bp.route(
    route="api/ai/generate-image",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def generate_image(req: func.HttpRequest) -> func.HttpResponse:
    """
    Generate an AI-powered drink image using Azure OpenAI FLUX.2-pro.

    Request Body:
        {
            "drinkTitle": str (name of the drink),
            "description": str (description of the drink)
        }

    Returns:
        HTTP 200: {result: true, msg: "OK", imageUrl: str}
        HTTP 400: {result: false, msg: error_message}
        HTTP 500: {result: false, msg: exception_message}
    """
    try:
        req_body = req.get_json()

        # Validate required fields
        if "drinkTitle" not in req_body or "description" not in req_body:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Missing 'drinkTitle' or 'description'"}
                ),
                mimetype="application/json",
                status_code=400,
            )

        drink_title = req_body["drinkTitle"]
        description = req_body["description"]

        # Validate fields are not empty
        if not drink_title.strip() or not description.strip():
            return func.HttpResponse(
                body=json.dumps(
                    {
                        "result": False,
                        "msg": "drinkTitle and description cannot be empty",
                    }
                ),
                mimetype="application/json",
                status_code=400,
            )

        # Get Azure OpenAI API key
        api_key = get_secret("AzureOpenAIKey")
        if not api_key:
            logging.error("Azure OpenAI API key not configured")
            return func.HttpResponse(
                body=json.dumps(
                    {
                        "result": False,
                        "msg": "Azure OpenAI service is not configured.",
                    }
                ),
                mimetype="application/json",
                status_code=500,
            )

        # Build image generation prompt
        image_prompt = build_image_prompt(drink_title, description)

        # Call FLUX.2-pro API
        logging.info(f"Generating image for drink: '{drink_title}'...")

        # Prepare request headers and payload
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
        }

        payload = {
            "prompt": image_prompt,
            "size": "1024x1024",
            "n": 1,
            "model": "flux.2-pro",
        }

        # Make request to FLUX.2-pro endpoint
        flux_url = f"{FLUX_ENDPOINT}?api-version={FLUX_API_VERSION}"
        response = requests.post(flux_url, headers=headers, json=payload, timeout=120)

        if response.status_code != 200:
            error_msg = f"FLUX API error: {response.status_code} - {response.text}"
            logging.error(error_msg)
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": error_msg}),
                mimetype="application/json",
                status_code=500,
            )

        # Parse response
        result = response.json()

        # FLUX.2-pro returns base64 encoded image in data[0].b64_json
        if (
            "data" in result
            and isinstance(result["data"], list)
            and len(result["data"]) > 0
        ):
            image_b64 = result["data"][0].get("b64_json")

            if image_b64:
                # Return base64 data directly - don't upload to blob until user saves
                logging.info(f"Image generated successfully for: '{drink_title}'")

                return func.HttpResponse(
                    body=json.dumps(
                        {"result": True, "msg": "OK", "imageData": image_b64}
                    ),
                    mimetype="application/json",
                )
            else:
                raise ValueError("No image data in FLUX response")
        else:
            raise ValueError(f"Unexpected FLUX response format: {result}")

    except requests.exceptions.Timeout:
        logging.error("FLUX API request timed out")
        return func.HttpResponse(
            body=json.dumps(
                {
                    "result": False,
                    "msg": "Image generation timed out. Please try again.",
                }
            ),
            mimetype="application/json",
            status_code=500,
        )
    except requests.exceptions.RequestException as e:
        logging.error(f"FLUX API request error: {e}")
        return func.HttpResponse(
            body=json.dumps(
                {
                    "result": False,
                    "msg": f"Failed to connect to image generation service: {str(e)}",
                }
            ),
            mimetype="application/json",
            status_code=500,
        )
    except ValueError as e:
        logging.error(f"Invalid request: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=400,
        )
    except Exception as e:
        logging.error(f"Error generating image: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )
