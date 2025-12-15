import logging

import azure.functions as func

from lib.creds import get_secret

bp = func.Blueprint()


@bp.function_name(name="welcome")
@bp.cosmos_db_trigger(
    arg_name="documents",
    container_name=get_secret("UserContainerName", "users"),
    database_name=get_secret("DatabaseName", "sip-n-share"),
    connection="AzureCosmosDBConnectionString",
    create_lease_container_if_not_exists=True,
    lease_container_name="leases",
)
def welcome(documents: func.DocumentList) -> None:
    logging.info("Python CosmosDB triggered.")
