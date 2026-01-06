#!/bin/bash
set -e

BACKEND_DIR="backend"

pre-commit install
pre-commit run black --files $(git ls-files ${BACKEND_DIR})
pre-commit run flake8 --files $(git ls-files ${BACKEND_DIR})
pre-commit run isort --files $(git ls-files ${BACKEND_DIR})

