from azure.core.credentials import AzureNamedKeyCredential
from azure.storage.blob import BlobServiceClient

from .creds import get_secret

credential = AzureNamedKeyCredential(
    name=get_secret(key="AZURE_STORAGE_ACCOUNT_NAME", default="sipnshare"),
    # NO DEFAULT KEY HERE
    key=get_secret(key="AZURE_STORAGE_ACCOUNT_KEY"),
)
blob_service_client = BlobServiceClient(
    account_url=get_secret(
        "AZURE_STORAGE_ACCOUNT_URL", default="https://sipnshare.blob.core.windows.net/"
    ),
    credential=credential,
)


def get_blob_client():
    return blob_service_client
