import base64
import json
import logging
import uuid

import azure.functions as func
from azure.storage.blob import ContentSettings

from lib.blob_client import get_blob_client
from lib.cosmos import UserContainerProxy
from lib.creds import get_secret
from shared_code.helper_functions import Relation, getFromTableByFilter

bp = func.Blueprint()

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/gif", "image/webp"}
CONTENT_TYPE_EXTENSIONS = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/gif": "gif",
    "image/webp": "webp",
}


def delete_old_avatar_from_blob(avatar_url: str | None) -> None:
    """
    Delete an old avatar from Azure Blob Storage if it exists there.

    Args:
        avatar_url: The URL of the avatar to delete. May be None or an external URL.
    """
    if not avatar_url:
        return

    try:
        # Get the storage account URL to check if this is our blob
        storage_account_url = get_secret(
            "AZURE_STORAGE_ACCOUNT_URL",
            default="https://sipnshare.blob.core.windows.net/",
        )

        # Only attempt to delete if it's a blob in our storage account
        if not avatar_url.startswith(storage_account_url):
            logging.info(f"Avatar URL is external, skipping deletion: {avatar_url}")
            return

        container_name = get_secret(key="AZURE_BLOB_CONTAINER_NAME", default="images")
        blob_service_client = get_blob_client()
        container_client = blob_service_client.get_container_client(container_name)

        # Extract blob name from URL
        # URL format: https://<account>.blob.core.windows.net/<container>/<blob_name>
        blob_name = avatar_url.split(f"{container_name}/")[-1]

        blob_client = container_client.get_blob_client(blob_name)
        blob_client.delete_blob()
        logging.info(f"Deleted old avatar: {blob_name}")
    except Exception as e:
        # Log but don't fail - the old blob might not exist or be inaccessible
        logging.warning(f"Failed to delete old avatar (may not exist): {e}")


def upload_avatar_to_blob(
    username: str, base64_data: str, content_type: str
) -> str | None:
    """
    Upload base64 encoded image data to Azure Blob Storage.

    Args:
        username: The username for generating a unique blob name
        base64_data: Base64 encoded image data
        content_type: MIME type of the image

    Returns:
        The URL of the uploaded blob, or None if upload fails
    """
    try:
        # Decode base64 data
        image_data = base64.b64decode(base64_data)

        # Generate unique filename
        extension = CONTENT_TYPE_EXTENSIONS.get(content_type, "jpg")
        blob_name = f"avatars/{username}_{uuid.uuid4()}.{extension}"

        # Upload to blob storage
        container_name = get_secret(key="AZURE_BLOB_CONTAINER_NAME", default="images")
        blob_service_client = get_blob_client()
        container_client = blob_service_client.get_container_client(container_name)

        blob_client = container_client.upload_blob(
            name=blob_name,
            data=image_data,
            content_settings=ContentSettings(content_type=content_type),
            overwrite=True,
        )

        # Return the URL of the uploaded blob
        return blob_client.url
    except Exception as e:
        logging.error(f"Failed to upload avatar: {e}")
        return None


@bp.route(
    route="user/update",
    methods=[func.HttpMethod.PUT],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def update(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body: dict[str, str] = req.get_json()
        logging.info(req.get_json())
        username = req_body.get("username")
        displayName = req_body.get("displayName")
        bio = req_body.get("bio")
        avatar = req_body.get("avatar")
        query_dict = {"username": (Relation.EQ, username)}
        query_results_all = getFromTableByFilter(
            get_secret("UserContainerName", "users"), query_dict
        )
        if len(query_results_all) == 1:
            user = query_results_all[0]
            if displayName is not None and len(displayName) > 0:
                user["displayName"] = displayName
            if bio is not None and len(bio) > 0:
                user["bio"] = bio
            if avatar is not None and isinstance(avatar, dict):
                avatar_data = avatar.get("data")
                content_type = avatar.get("contentType")
                if avatar_data and content_type:
                    if content_type not in ALLOWED_CONTENT_TYPES:
                        return func.HttpResponse(
                            body=json.dumps(
                                {
                                    "result": False,
                                    "msg": f"Invalid content type. Allowed: {', '.join(ALLOWED_CONTENT_TYPES)}",
                                }
                            ),
                            mimetype="application/json",
                            status_code=400,
                        )
                    # Delete old avatar from blob storage if it exists
                    old_avatar_url = user.get("avatarURL")
                    delete_old_avatar_from_blob(old_avatar_url)

                    # Upload new avatar to blob storage
                    avatar_url = upload_avatar_to_blob(
                        username, avatar_data, content_type
                    )
                    if avatar_url:
                        user["avatarURL"] = avatar_url
            logging.info(user)
            UserContainerProxy.upsert_item(body=user)
            logging.info("update successful")
            return func.HttpResponse(
                body=json.dumps({"result": True, "msg": "OK"}),
                mimetype="application/json",
            )
        elif len(query_results_all) == 0:
            logging.info("Nonexistent user!")
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "User does not exist"}),
                mimetype="application/json",
            )
    except Exception as e:
        logging.error(e)
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": e.__str__}),
            mimetype="application/json",
            status_code=500,
        )
