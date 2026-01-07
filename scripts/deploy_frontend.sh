#!/bin/bash
set -e

GCP_REGION="europe-west1"
GCP_PROJECT_ID="sip-n-share"
GCP_ARTIFACT_REGISTRY_NAME="sip-n-share"
FRONTEND_SERVICE_NAME="frontend"
FRONTEND_IMAGE="${GCP_REGION}-docker.pkg.dev/${GCP_PROJECT_ID}/${GCP_ARTIFACT_REGISTRY_NAME}/${FRONTEND_SERVICE_NAME}:latest"

gcloud run deploy ${FRONTEND_SERVICE_NAME} --image=${FRONTEND_IMAGE} --region=${GCP_REGION} --platform=managed --allow-unauthenticated --port=3000


