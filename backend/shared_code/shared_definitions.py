import os
import uuid

from azure.cosmos import CosmosClient

supported_languages = ["en", "es", "cy", "ta", "zh-Hans", "ar"]
MyCosmos = CosmosClient.from_connection_string(
    os.environ["AzureCosmosDBConnectionString"]
)
SipNShareProxy = MyCosmos.get_database_client(os.environ["DatabaseName"])
UserContainerProxy = SipNShareProxy.get_container_client(
    os.environ["UserContainerName"]
)
PostContainerProxy = SipNShareProxy.get_container_client(
    os.environ["PostContainerName"]
)
CommentsContainerProxy = SipNShareProxy.get_container_client(
    os.environ["CommentsContainerName"]
)
CommentLikesContainerProxy = SipNShareProxy.get_container_client(
    os.environ["CommentLikesContainerName"]
)
PostLikesContainerProxy = SipNShareProxy.get_container_client(
    os.environ["PostLikesContainerName"]
)
params = {"api-version": "3.0", "to": supported_languages}

headers = {
    "Ocp-Apim-Subscription-Key": os.environ["TranslationKey"],
    "Ocp-Apim-Subscription-Region": os.environ["TranslationLocation"],
    "Content-type": "application/json",
    "X-ClientTraceId": str(uuid.uuid4()),
}


class InvalidPasswordError(ValueError):
    pass


class InvalidUsernameError(ValueError):
    pass
