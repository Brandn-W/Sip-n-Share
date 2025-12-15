import uuid

from azure.cosmos import CosmosClient

from lib.creds import get_secret

supported_languages = ["en", "es", "cy", "ta", "zh-Hans", "ar"]


MyCosmos = CosmosClient.from_connection_string(
    get_secret("AzureCosmosDBConnectionString")
)
SipNShareProxy = MyCosmos.get_database_client(get_secret("DatabaseName", "sip-n-share"))
UserContainerProxy = SipNShareProxy.get_container_client(
    get_secret("UserContainerName", "users")
)
PostContainerProxy = SipNShareProxy.get_container_client(
    get_secret("PostContainerName", "posts")
)
CommentsContainerProxy = SipNShareProxy.get_container_client(
    get_secret("CommentsContainerName", "comments")
)
CommentLikesContainerProxy = SipNShareProxy.get_container_client(
    get_secret("CommentLikesContainerName", "commentLikes")
)
PostLikesContainerProxy = SipNShareProxy.get_container_client(
    get_secret("PostLikesContainerName", "postLikes")
)
params = {"api-version": "3.0", "to": supported_languages}

headers = {
    "Ocp-Apim-Subscription-Key": get_secret("TranslationKey", "translation-key"),
    "Ocp-Apim-Subscription-Region": get_secret(
        "TranslationLocation", "translation-location"
    ),
    "Content-type": "application/json",
    "X-ClientTraceId": str(uuid.uuid4()),
}


class InvalidPasswordError(ValueError):
    pass


class InvalidUsernameError(ValueError):
    pass
