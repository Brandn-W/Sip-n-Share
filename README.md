# Cloud App Development CW2 Repo

## Base Setup (EXAMINER INSTRUCTIONS)

### Root Folder [root](./)

```bash
npm install
```

### Backend Folder [backend](./backend)

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Frontend Folder [frontend](./frontend)

```bash
npm install
```

### DEPLOYMENT:

First, make sure you have set up your Function App and GCloud app.

(From project root) 
```bash
cd ./backend
func azure functionapp publish <YOUR FUNCTION APP NAME>
cd ../frontend
gcloud app deploy --version test
```







### Running the Application [root](./)

```bash
npm run dev
```

**Reason**: This will start the application.
_Note: This will start the backend and frontend servers simultaneously._
## Next Steps

- [Fill local.settings.json](./local.settings.json.example) (Required)

- [Setup pre-commit hooks](./docs/PRE_COMMIT_SETUP.md) (Recommended)

- [Setup CI/CD](./docs/CICD.md) (Optional)
- [Setup Terraform](./docs/TERRAFORM.md) (Optional)

## Documentation
- [Backend API Documentation](./docs/BACKEND_API.md)

## Troubleshooting

- `npm run dev` will not work if the backend or frontend folders are not set up, or if the virtual environment is not activated.
