#!/bin/bash
set -e

FRONTEND_DIR="frontend"
GCP_REGION="europe-west1"
GCP_PROJECT_ID="sip-n-share"
GCP_ARTIFACT_REGISTRY_NAME="sip-n-share"
FRONTEND_SERVICE_NAME="frontend"
FRONTEND_IMAGE="${GCP_REGION}-docker.pkg.dev/${GCP_PROJECT_ID}/${GCP_ARTIFACT_REGISTRY_NAME}/${FRONTEND_SERVICE_NAME}:latest"

cd ${FRONTEND_DIR}
gcloud builds submit --suppress-logs --config=cloudbuild.yaml --substitutions=_FRONTEND_IMAGE=${FRONTEND_IMAGE}

