#!/bin/bash
set -e

BACKEND_DIR="backend"

cd ${BACKEND_DIR}
zip -r ../function_app.zip . -x "*.pyc" -x "__pycache__/*" -x "*/__pycache__/*" -x "local.settings.json" -x "*.md" -x ".venv/*" -x "venv/*" -x ".git/*" -x ".env*" -x "tests/*" -x "*.log"

