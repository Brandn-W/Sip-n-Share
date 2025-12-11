# Terraform Setup Instructions

This project uses [Terraform](https://www.terraform.io/) to manage infrastructure on Azure and Google Cloud Platform.

### 1. Install Terraform

Install Terraform following the [official installation guide](https://developer.hashicorp.com/terraform/downloads).

### 2. Authenticate with cloud providers

**Azure:**

```bash
az login
```

**Google Cloud:**

```bash
gcloud auth login
gcloud auth application-default login
```

### 3. Initialize Terraform

```bash
cd terraform
terraform init
```

## Usage

### Plan changes

Preview infrastructure changes before applying:

```bash
terraform plan
```

### Apply changes

Create or update infrastructure:

```bash
terraform apply
```

### Destroy infrastructure

Remove all managed resources:

```bash
terraform destroy
```

## Configuration

Variables can be customized in `variables.tf` or via command line:

```bash
terraform apply -var="project_id=your-project-id"
```

## Infrastructure Overview

- **Azure**: Resource Group, Key Vault, Storage Accounts, Cosmos DB, Function App, Communication Service
- **Google Cloud**: Cloud Run service, Artifact Registry, Service Accounts, Workload Identity Pool, Compute Instance
