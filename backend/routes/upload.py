import json
import logging

import azure.functions as func

from lib.blob_client import get_blob_client
from lib.creds import get_secret

bp = func.Blueprint()


# https://shravanksubrahmanya.medium.com/efficient-multi-file-upload-to-azure-blob-storage-with-pre-signed-urls-a-step-by-step-guide-for-81dd1f957a3e
@bp.route(route="upload", methods=["POST"])
def upload(req: func.HttpRequest) -> func.HttpResponse:
    logging.info("Uploading file to blob storage.")

    try:
        file = req.files.get("file")
        if not file:
            return func.HttpResponse(
                json.dumps({"error": "No file provided"}),
                status_code=400,
                mimetype="application/json",
            )

        container_name = get_secret(key="AZURE_BLOB_CONTAINER_NAME", default="images")
        blob_service_client = get_blob_client()
        container_client = blob_service_client.get_container_client(container_name)

        container_client.upload_blob(
            name=file.filename, data=file.stream.read(), overwrite=True
        )

        return func.HttpResponse(
            json.dumps({"message": f"File {file.filename} uploaded successfully"}),
            status_code=200,
            mimetype="application/json",
        )
    except Exception as e:
        logging.error(f"Unexpected error: {e}")
        return func.HttpResponse(
            json.dumps({"error": f"Unexpected error: {e}"}),
            status_code=500,
            mimetype="application/json",
        )
