#!/bin/bash
set -e

FRONTEND_DIR="frontend"

pre-commit install
pre-commit run prettier --files $(git ls-files ${FRONTEND_DIR})
pre-commit run eslint --files $(git ls-files ${FRONTEND_DIR})

