import datetime
import json
import logging
import uuid
from typing import Any, TypedDict

import azure.functions as func

from lib.blob_client import get_blob_client
from lib.cosmos import PostContainerProxy
from shared_code.helper_functions import (
    format_translations,
    hasUniqueUsername,
    translate_text,
    unsupported_language,
)

bp = func.Blueprint()

# ============================================================================
# Constants
# ============================================================================
TITLE_MIN_LENGTH = 5
TITLE_MAX_LENGTH = 70
CONTENT_MIN_LENGTH = 5
CONTENT_MAX_LENGTH = 25000
INGREDIENT_NAME_MIN_LENGTH = 1
INGREDIENT_NAME_MAX_LENGTH = 100
INSTRUCTION_MIN_LENGTH = 1
INSTRUCTION_MAX_LENGTH = 100
MAX_INGREDIENTS = 50
MAX_INSTRUCTIONS = 50
MAX_IMAGES = 5
MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5MB

ALLOWED_IMAGE_CONTENT_TYPES = [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
]


# ============================================================================
# Type Definitions
# ============================================================================
class Ingredient(TypedDict):
    name: str
    amount: str
    unit: str


class TranslatedIngredient(TypedDict):
    name: list[dict]  # List of {language: str, text: str}
    amount: str
    unit: str


class CreatePostRequest(TypedDict, total=False):
    username: str  # Required
    title: str  # Required
    content: str  # Required
    prepTime: int  # Optional
    ingredients: list[Ingredient]  # Optional
    instructions: list[str]  # Optional
    autoBookmark: bool  # Optional, default False - auto-bookmark after creation


class ValidationResult(TypedDict):
    valid: bool
    error: str | None


# ============================================================================
# Validation Functions
# ============================================================================
def validate_required_fields(req_body: dict[str, Any]) -> ValidationResult:
    """Validate that all required fields are present."""
    required_fields = ["username", "title", "content"]
    for field in required_fields:
        if field not in req_body or req_body[field] is None:
            return {"valid": False, "error": f"Missing required field: {field}"}
        if not isinstance(req_body[field], str):
            return {"valid": False, "error": f"Field '{field}' must be a string"}
    return {"valid": True, "error": None}


def validate_title(title: str) -> ValidationResult:
    """Validate title length constraints."""
    title_length = len(title.strip())
    if title_length < TITLE_MIN_LENGTH:
        return {
            "valid": False,
            "error": f"Title must be at least {TITLE_MIN_LENGTH} characters",
        }
    if title_length >= TITLE_MAX_LENGTH:
        return {
            "valid": False,
            "error": f"Title must be less than {TITLE_MAX_LENGTH} characters",
        }
    return {"valid": True, "error": None}


def validate_content(content: str) -> ValidationResult:
    """Validate content length constraints."""
    content_length = len(content.strip())
    if content_length < CONTENT_MIN_LENGTH:
        return {
            "valid": False,
            "error": f"Content must be at least {CONTENT_MIN_LENGTH} characters",
        }
    if content_length >= CONTENT_MAX_LENGTH:
        return {
            "valid": False,
            "error": f"Content must be less than {CONTENT_MAX_LENGTH} characters",
        }
    return {"valid": True, "error": None}


def validate_prep_time(prep_time: Any) -> ValidationResult:
    """Validate prep time is a positive integer (in minutes)."""
    if prep_time is None:
        return {"valid": True, "error": None}
    if not isinstance(prep_time, int):
        return {"valid": False, "error": "prepTime must be an integer"}
    if prep_time < 0:
        return {"valid": False, "error": "prepTime must be a positive number"}
    return {"valid": True, "error": None}


def validate_ingredient(ingredient: dict[str, Any], index: int) -> ValidationResult:
    """Validate a single ingredient object."""
    required_keys = ["name", "amount", "unit"]
    for key in required_keys:
        if key not in ingredient:
            return {
                "valid": False,
                "error": f"Ingredient at index {index} is missing required field: {key}",
            }

    name = ingredient.get("name", "")
    if not isinstance(name, str):
        return {
            "valid": False,
            "error": f"Ingredient name at index {index} must be a string",
        }
    name_length = len(name.strip())
    if name_length < INGREDIENT_NAME_MIN_LENGTH:
        return {
            "valid": False,
            "error": f"Ingredient name at index {index} must be at least {INGREDIENT_NAME_MIN_LENGTH} character",
        }
    if name_length >= INGREDIENT_NAME_MAX_LENGTH:
        return {
            "valid": False,
            "error": f"Ingredient name at index {index} must be less than {INGREDIENT_NAME_MAX_LENGTH} characters",
        }

    # Validate amount and unit are strings
    if not isinstance(ingredient.get("amount", ""), str):
        return {
            "valid": False,
            "error": f"Ingredient amount at index {index} must be a string",
        }
    if not isinstance(ingredient.get("unit", ""), str):
        return {
            "valid": False,
            "error": f"Ingredient unit at index {index} must be a string",
        }

    return {"valid": True, "error": None}


def validate_ingredients(ingredients: Any) -> ValidationResult:
    """Validate ingredients array."""
    if ingredients is None:
        return {"valid": True, "error": None}
    if not isinstance(ingredients, list):
        return {"valid": False, "error": "ingredients must be an array"}
    if len(ingredients) > MAX_INGREDIENTS:
        return {
            "valid": False,
            "error": f"ingredients cannot exceed {MAX_INGREDIENTS} items",
        }

    for index, ingredient in enumerate(ingredients):
        if not isinstance(ingredient, dict):
            return {
                "valid": False,
                "error": f"Ingredient at index {index} must be an object",
            }
        result = validate_ingredient(ingredient, index)
        if not result["valid"]:
            return result

    return {"valid": True, "error": None}


def validate_instruction(instruction: Any, index: int) -> ValidationResult:
    """Validate a single instruction string."""
    if not isinstance(instruction, str):
        return {
            "valid": False,
            "error": f"Instruction at index {index} must be a string",
        }
    instruction_length = len(instruction.strip())
    if instruction_length < INSTRUCTION_MIN_LENGTH:
        return {
            "valid": False,
            "error": f"Instruction at index {index} must be at least {INSTRUCTION_MIN_LENGTH} character",
        }
    if instruction_length >= INSTRUCTION_MAX_LENGTH:
        return {
            "valid": False,
            "error": f"Instruction at index {index} must be less than {INSTRUCTION_MAX_LENGTH} characters",
        }
    return {"valid": True, "error": None}


def validate_instructions(instructions: Any) -> ValidationResult:
    """Validate instructions array."""
    if instructions is None:
        return {"valid": True, "error": None}
    if not isinstance(instructions, list):
        return {"valid": False, "error": "instructions must be an array"}
    if len(instructions) > MAX_INSTRUCTIONS:
        return {
            "valid": False,
            "error": f"instructions cannot exceed {MAX_INSTRUCTIONS} items",
        }

    for index, instruction in enumerate(instructions):
        result = validate_instruction(instruction, index)
        if not result["valid"]:
            return result

    return {"valid": True, "error": None}


def validate_single_image(
    image_data: bytes, content_type: str | None, index: int
) -> ValidationResult:
    """Validate a single image's data and content type."""
    if len(image_data) > MAX_IMAGE_SIZE_BYTES:
        return {
            "valid": False,
            "error": f"Image at index {index} exceeds maximum size of {MAX_IMAGE_SIZE_BYTES // (1024 * 1024)}MB",
        }

    if content_type and content_type not in ALLOWED_IMAGE_CONTENT_TYPES:
        return {
            "valid": False,
            "error": f"Image type '{content_type}' at index {index} is not supported. Allowed types: {', '.join(ALLOWED_IMAGE_CONTENT_TYPES)}",
        }

    return {"valid": True, "error": None}


def validate_images(images: list[tuple[bytes, str | None]] | None) -> ValidationResult:
    """Validate list of images."""
    if images is None or len(images) == 0:
        return {"valid": True, "error": None}

    if len(images) > MAX_IMAGES:
        return {
            "valid": False,
            "error": f"Cannot upload more than {MAX_IMAGES} images",
        }

    for index, (image_data, content_type) in enumerate(images):
        result = validate_single_image(image_data, content_type, index)
        if not result["valid"]:
            return result

    return {"valid": True, "error": None}


def validate_request(
    req_body: dict[str, Any], images: list[tuple[bytes, str | None]] | None
) -> ValidationResult:
    """Run all validation checks on the request."""
    # Validate required fields
    result = validate_required_fields(req_body)
    if not result["valid"]:
        return result

    # Validate title
    result = validate_title(req_body["title"])
    if not result["valid"]:
        return result

    # Validate content
    result = validate_content(req_body["content"])
    if not result["valid"]:
        return result

    # Validate optional prepTime
    result = validate_prep_time(req_body.get("prepTime"))
    if not result["valid"]:
        return result

    # Validate optional ingredients
    result = validate_ingredients(req_body.get("ingredients"))
    if not result["valid"]:
        return result

    # Validate optional instructions
    result = validate_instructions(req_body.get("instructions"))
    if not result["valid"]:
        return result

    # Validate optional images
    result = validate_images(images)
    if not result["valid"]:
        return result

    return {"valid": True, "error": None}


# ============================================================================
# Helper Functions
# ============================================================================
def upload_image_to_blob(
    image_data: bytes, content_type: str, username: str
) -> str | None:
    """Upload a single image to Azure Blob Storage and return the URL."""
    try:
        blob_client = get_blob_client()
        container_name = "images"

        # Generate a unique filename
        file_extension = content_type.split("/")[-1]
        if file_extension == "jpeg":
            file_extension = "jpg"
        blob_name = f"posts/{username}_{uuid.uuid4()}.{file_extension}"

        # Get or create the container
        container_client = blob_client.get_container_client(container_name)
        try:
            container_client.create_container()
        except Exception:
            pass  # Container already exists

        # Upload the blob
        blob = container_client.get_blob_client(blob_name)
        blob.upload_blob(image_data, content_type=content_type, overwrite=True)

        return blob.url
    except Exception as e:
        logging.error(f"Failed to upload image to blob storage: {e}")
        return None


def upload_images_to_blob(
    images: list[tuple[bytes, str | None]], username: str
) -> list[str]:
    """Upload multiple images to Azure Blob Storage and return the URLs."""
    image_urls: list[str] = []
    for image_data, content_type in images:
        url = upload_image_to_blob(image_data, content_type or "image/jpeg", username)
        if url:
            image_urls.append(url)
        else:
            logging.warning("Failed to upload one image, continuing with others")
    return image_urls


def create_post_document(
    username: str,
    title_translations: list[dict],
    content_translations: list[dict],
    prep_time: int | None,
    ingredients_translations: list[TranslatedIngredient],
    instructions_translations: list[list[dict]],
    image_urls: list[str],
) -> dict[str, Any]:
    """Create the post document structure for Cosmos DB."""
    post_body = {
        "username": username,
        "title": title_translations,
        "texts": content_translations,
        "prepTime": prep_time,
        "ingredients": ingredients_translations,
        "instructions": instructions_translations,
        "imageUrls": image_urls,
        "createdAt": datetime.datetime.now().strftime("%m/%d/%Y, %H:%M:%S"),
        "likesCount": 0,
        "commentsCount": 0,
    }
    return post_body


def translate_and_format(text: str) -> tuple[list[dict] | None, str | None]:
    """Translate text and return formatted translations or error message."""
    try:
        response = translate_text(text)
        if response.status_code != 200:
            logging.error(f"Translation API error: {response.status_code}")
            return None, "Translation service unavailable"

        translation_result = response.json()[0]
        logging.info(f"Translation result: {translation_result}")

        if unsupported_language(translation_result["detectedLanguage"]):
            return None, "Unsupported language detected"

        translations = format_translations(
            text,
            translation_result["detectedLanguage"],
            translation_result["translations"],
        )
        return translations, None
    except Exception as e:
        logging.error(f"Translation error: {e}")
        return None, "Translation failed"


def translate_ingredients(
    ingredients: list[Ingredient] | None,
) -> tuple[list[TranslatedIngredient], str | None]:
    """Translate ingredient names and return list of translated ingredients."""
    if not ingredients:
        return [], None

    translated_ingredients: list[TranslatedIngredient] = []
    for index, ingredient in enumerate(ingredients):
        name = ingredient.get("name", "").strip()
        if not name:
            continue

        name_translations, error = translate_and_format(name)
        if error:
            logging.error(f"Failed to translate ingredient at index {index}: {error}")
            return [], f"Failed to translate ingredient '{name}': {error}"

        translated_ingredients.append(
            {
                "name": name_translations,
                "amount": ingredient.get("amount", ""),
                "unit": ingredient.get("unit", ""),
            }
        )

    return translated_ingredients, None


def translate_instructions(
    instructions: list[str] | None,
) -> tuple[list[list[dict]], str | None]:
    """Translate instructions and return list of translated instructions."""
    if not instructions:
        return [], None

    translated_instructions: list[list[dict]] = []
    for index, instruction in enumerate(instructions):
        instruction_text = instruction.strip()
        if not instruction_text:
            continue

        instruction_translations, error = translate_and_format(instruction_text)
        if error:
            logging.error(f"Failed to translate instruction at index {index}: {error}")
            return [], f"Failed to translate instruction at index {index}: {error}"

        translated_instructions.append(instruction_translations)

    return translated_instructions, None


def create_error_response(message: str, status_code: int = 400) -> func.HttpResponse:
    """Create a standardized error response."""
    return func.HttpResponse(
        body=json.dumps({"result": False, "msg": message}),
        mimetype="application/json",
        status_code=status_code,
    )


def create_success_response(
    message: str = "OK", data: dict | None = None, status_code: int = 201
) -> func.HttpResponse:
    """Create a standardized success response."""
    response_body = {"result": True, "msg": message}
    if data:
        response_body["data"] = data
    return func.HttpResponse(
        body=json.dumps(response_body),
        mimetype="application/json",
        status_code=status_code,
    )


# ============================================================================
# Main Route Handler
# ============================================================================
@bp.route(
    route="post/create",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def create(req: func.HttpRequest) -> func.HttpResponse:
    """
    Create a new post with optional recipe details and image.

    Request Headers:
        Content-Type: application/json

    Request Body (JSON):
        - username (str, required): The identifier of the user creating the post
        - title (str, required): The title of the post (5-70 characters)
        - content (str, required): The content of the post (5-25000 characters)
        - prepTime (int, optional): The prep time for the recipe in minutes
        - ingredients (list, optional): List of ingredients with name, amount, unit
        - instructions (list, optional): List of instruction strings
        - images (list, optional): List of images (max 5), each with data and contentType (max 5MB each)

    Returns:
        HTTP 201: Post created successfully
        HTTP 400: Validation error
        HTTP 404: User not found
        HTTP 500: Server error
    """
    logging.info("Processing create post request")

    # ========================================================================
    # Step 1: Parse Request Body
    # ========================================================================
    try:
        req_body = req.get_json()
    except ValueError as e:
        logging.error(f"Invalid JSON in request body: {e}")
        return create_error_response("Invalid JSON in request body")

    # ========================================================================
    # Step 2: Extract Image Data (if present)
    # ========================================================================
    images: list[tuple[bytes, str | None]] = []

    # Check if images are in the request (list of base64 encoded images)
    if "images" in req_body and req_body["images"]:
        try:
            import base64

            images_list = req_body["images"]
            if not isinstance(images_list, list):
                return create_error_response("images must be an array")

            for index, image_info in enumerate(images_list):
                if isinstance(image_info, dict):
                    image_data = base64.b64decode(image_info.get("data", ""))
                    image_content_type = image_info.get("contentType", "image/jpeg")
                    images.append((image_data, image_content_type))
                elif isinstance(image_info, str):
                    # Handle base64 string directly
                    image_data = base64.b64decode(image_info)
                    images.append((image_data, "image/jpeg"))
                else:
                    return create_error_response(
                        f"Invalid image format at index {index}"
                    )
        except Exception as e:
            logging.error(f"Failed to decode images: {e}")
            return create_error_response("Invalid image data")

    # ========================================================================
    # Step 3: Validate Request
    # ========================================================================
    validation_result = validate_request(req_body, images if images else None)
    if not validation_result["valid"]:
        logging.warning(f"Validation failed: {validation_result['error']}")
        return create_error_response(validation_result["error"] or "Validation failed")

    # ========================================================================
    # Step 4: Check User Exists
    # ========================================================================
    username = req_body["username"]
    username_exists = not hasUniqueUsername(username)
    if not username_exists:
        logging.warning(f"User not found: {username}")
        return create_error_response("User does not exist", status_code=404)

    # ========================================================================
    # Step 5: Translate Title
    # ========================================================================
    title = req_body["title"].strip()
    title_translations, title_error = translate_and_format(title)
    if title_error:
        logging.error(f"Title translation failed: {title_error}")
        return create_error_response(title_error)

    # ========================================================================
    # Step 6: Translate Content
    # ========================================================================
    content = req_body["content"].strip()
    content_translations, content_error = translate_and_format(content)
    if content_error:
        logging.error(f"Content translation failed: {content_error}")
        return create_error_response(content_error)

    # ========================================================================
    # Step 7: Translate Ingredients
    # ========================================================================
    ingredients_translations, ingredients_error = translate_ingredients(
        req_body.get("ingredients")
    )
    if ingredients_error:
        logging.error(f"Ingredients translation failed: {ingredients_error}")
        return create_error_response(ingredients_error)

    # ========================================================================
    # Step 8: Translate Instructions
    # ========================================================================
    instructions_translations, instructions_error = translate_instructions(
        req_body.get("instructions")
    )
    if instructions_error:
        logging.error(f"Instructions translation failed: {instructions_error}")
        return create_error_response(instructions_error)

    # ========================================================================
    # Step 9: Upload Images (if present)
    # ========================================================================
    image_urls: list[str] = []
    if images:
        image_urls = upload_images_to_blob(images, username)
        if len(image_urls) < len(images):
            logging.warning(
                f"Some images failed to upload: {len(image_urls)}/{len(images)} succeeded"
            )

    # ========================================================================
    # Step 10: Create Post Document
    # ========================================================================
    post_document = create_post_document(
        username=username,
        title_translations=title_translations,
        content_translations=content_translations,
        prep_time=req_body.get("prepTime"),
        ingredients_translations=ingredients_translations,
        instructions_translations=instructions_translations,
        image_urls=image_urls,
    )

    # ========================================================================
    # Step 11: Save to Cosmos DB
    # ========================================================================
    try:
        created_item = PostContainerProxy.create_item(
            body=post_document, enable_automatic_id_generation=True
        )
        logging.info(f"Post created successfully with id: {created_item.get('id')}")

        # ====================================================================
        # Step 12: Auto-bookmark if requested
        # ====================================================================
        bookmarked = False
        if req_body.get("autoBookmark", False):
            try:
                from lib.cosmos import PostBookmarksContainerProxy

                bookmark_body = {
                    "username": username,
                    "postId": created_item.get("id"),
                    "createdAt": datetime.datetime.now().strftime("%m/%d/%Y, %H:%M:%S"),
                }
                PostBookmarksContainerProxy.create_item(
                    body=bookmark_body, enable_automatic_id_generation=True
                )
                bookmarked = True
                logging.info(
                    f"Auto-bookmarked post {created_item.get('id')} for user {username}"
                )
            except Exception as e:
                logging.warning(f"Failed to create bookmark: {e}")
                bookmarked = False

        return create_success_response(
            message="Post created successfully",
            data={"postId": created_item.get("id"), "bookmarked": bookmarked},
        )
    except Exception as e:
        logging.error(f"Failed to create post in Cosmos DB: {e}")
        return create_error_response("Failed to create post", status_code=500)
