from azure.cosmos import ContainerProxy, CosmosClient, DatabaseProxy
from lib.creds import get_secret

cosmos_client = CosmosClient.from_connection_string(
    get_secret("COSMOS_DB_CONNECTION_STRING")
)

cosmos_database: DatabaseProxy = cosmos_client.get_database_client(
    get_secret("COSMOS_DB_NAME", default="sip-n-share")
)
cosmos_container: ContainerProxy = cosmos_database.get_container_client(
    get_secret("COSMOS_USERS_CONTAINER_NAME", default="users")
)
