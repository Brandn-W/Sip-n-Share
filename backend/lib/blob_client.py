from azure.identity import DefaultAzureCredential
from azure.storage.blob import BlobServiceClient

from .creds import get_secret

credential = DefaultAzureCredential()
blob_service_client = BlobServiceClient(
    account_url=get_secret("AZURE_STORAGE_ACCOUNT_URL"),
    credential=credential,
)

print(blob_service_client.account_name)
