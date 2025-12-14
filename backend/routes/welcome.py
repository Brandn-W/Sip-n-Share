import logging
import os

import azure.functions as func

bp = func.Blueprint()


@bp.function_name(name="welcome")
@bp.cosmos_db_trigger(
    arg_name="documents",
    container_name=os.environ["UserContainerName"],
    database_name=os.environ["DatabaseName"],
    connection="AzureCosmosDBConnectionString",
    create_lease_container_if_not_exists=True,
    lease_container_name="leases",
)
def welcome(documents: func.DocumentList) -> None:
    logging.info("Python CosmosDB triggered.")
