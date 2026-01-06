#!/bin/bash
set -e

AZURE_RESOURCE_GROUP="cw2"
AZURE_FUNCTION_APP_NAME="sip-n-share"

az functionapp deployment source config-zip \
    --resource-group "$AZURE_RESOURCE_GROUP" \
    --name "$AZURE_FUNCTION_APP_NAME" \
    --src function_app.zip

