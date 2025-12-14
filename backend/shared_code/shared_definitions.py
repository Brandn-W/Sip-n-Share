import os
import uuid

from azure.cosmos import CosmosClient

supported_languages = ["en", "es", "cy", "ta", "zh-Hans", "ar"]


def get_env_var(name: str) -> str:
    """Get environment variable with helpful error message if missing."""
    value = os.environ.get(name)
    if value is None:
        raise ValueError(
            f"Missing required environment variable: {name}. "
            f"Please ensure it's set in local.settings.json (Values section) "
            f"or in your Azure Function App settings."
        )
    return value


MyCosmos = CosmosClient.from_connection_string(
    get_env_var("AzureCosmosDBConnectionString")
)
SipNShareProxy = MyCosmos.get_database_client(get_env_var("DatabaseName"))
UserContainerProxy = SipNShareProxy.get_container_client(
    get_env_var("UserContainerName")
)
PostContainerProxy = SipNShareProxy.get_container_client(
    get_env_var("PostContainerName")
)
CommentsContainerProxy = SipNShareProxy.get_container_client(
    get_env_var("CommentsContainerName")
)
CommentLikesContainerProxy = SipNShareProxy.get_container_client(
    get_env_var("CommentLikesContainerName")
)
PostLikesContainerProxy = SipNShareProxy.get_container_client(
    get_env_var("PostLikesContainerName")
)
params = {"api-version": "3.0", "to": supported_languages}

headers = {
    "Ocp-Apim-Subscription-Key": get_env_var("TranslationKey"),
    "Ocp-Apim-Subscription-Region": get_env_var("TranslationLocation"),
    "Content-type": "application/json",
    "X-ClientTraceId": str(uuid.uuid4()),
}


class InvalidPasswordError(ValueError):
    pass


class InvalidUsernameError(ValueError):
    pass
