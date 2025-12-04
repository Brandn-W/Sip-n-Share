## Cloud App Development CW2 Repo

`backend/` - has the backend logic (Python Azure Function App)

`frontend/` - has the frontend logic (Next.js)

## Development Setup

### Running the Application

To run both the backend (Azure Function App) and frontend (Next.js) simultaneously:

```bash
npm run dev
```

This will start:

- Backend: Azure Function App on the default port (usually 7071)
- Frontend: Next.js dev server on port 3000

### Running Services Individually

- **Backend only**: `npm run dev:backend` or `cd backend && func start`
- **Frontend only**: `npm run dev:frontend` or `cd frontend && npm run dev`

### Prerequisites

- Node.js and npm (for frontend and root scripts)
- Python 3.9+ (for backend)
- Azure Functions Core Tools (`func`) installed globally
- Backend dependencies: `cd backend && pip install -r requirements.txt`
- Frontend dependencies: `cd frontend && npm install`

For pre-commit linting and formatting setup, see [PRE_COMMIT_SETUP.md](./PRE_COMMIT_SETUP.md)
