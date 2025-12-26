#!/bin/bash

# backend
cd backend
if [ -d ".venv" ]; then
    source .venv/bin/activate
else
    python -m venv .venv
    source .venv/bin/activate
fi

pip install -r requirements.txt

cd ..

# frontend
cd frontend
if [ -d "node_modules" ]; then
    npm i
else
    npm ci
fi

cd ..

# run the application
npm run dev