# Cloud App Development CW2 Repo

## Base Setup (EXAMINER INSTRUCTIONS)

### PREREQUISITES.

In your Azure project, set up the following services:
    - Azure Functions, python version 3.11.x
        - Make sure to add your environment variables and check "Deployment Slot Setting"!
    - Azure Cosmos DB
        - Make sure the database and container names match the ones in `local.settings.json`!
    - Azure Blob Storage 
    - Azure Communication Services, 
    - Azure OpenAI Service (Phi-4 AI model), 
    - Azure AI Content Safety
    - Azure Translator API, 
    - Azure Key Vault
    - Azure Application Insights

In your Google Cloud Project, set up the following services:
    - Google Cloud Run (containerized frontend hosting)
    - Google Cloud Build (CI/CD)
    - Google Artifact Registry
    - Google Compute Engine (GitLab runner)
    - Workload Identity Federation (OIDC authentication)
    - Secret Manager


From the pre-requisite setup, please note your:
    - Azure Resource Group name
    - Azure Function app name
    - Google Cloud Project region
    - Google Cloud Project ID
    - GCP Artifact Registry name

### SETUP.

### Navigate to Root Folder [root](./)

```bash
npm install
```

### Navigate to Backend Folder [backend](./backend)

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Navigate to Frontend Folder [frontend](./frontend)

```bash
npm install
```

### DEPLOYMENT:

First, make sure you have set up your Function App and GCloud app.

Next, edit the scripts in the `scripts` folder in the following way:

For `scripts/build_frontend.sh` and `scripts/deploy_frontend.sh`:
    - Replace `GCP_REGION` with yours.
    - Replace `GCP_PROJECT_ID` with yours.
    - Replace `GCP_ARTIFACT_REGISTRY_NAME` with yours.

For `scripts/deploy_backend.sh`:
    - Replace `AZURE_RESOURCE_GROUP` with yours.
    - Replace `AZURE_FUNCTION_APP_NAME` with yours.

Then, navigate to project root.
 
```bash
scripts/build_backend.sh
scripts/build_frontend.sh
scripts/deploy_backend.sh
scripts/deploy_frontend.sh
```

And the app will deploy!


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
