# CI/CD Setup Instructions

This project uses [GitLab CI/CD](https://docs.gitlab.com/ee/ci/) to automatically test, build, and deploy the application.

## Pipeline Stages

The CI/CD pipeline consists of three stages:

1. **test** - Runs linting and code quality checks
2. **build** - Builds frontend Docker image and backend deployment package
3. **deploy** - Deploys backend to Azure Function App

## When pipelines run

Pipelines run automatically on:

- Commits to `main` branch
- Merge requests targeting `main` branch
- Manual triggers from GitLab web interface

## Manual pipeline execution

You can manually trigger pipelines with specific stages: [https://git.soton.ac.uk/aa7g23/cloud-app-backend/-/pipelines](https://git.soton.ac.uk/aa7g23/cloud-app-backend/-/pipelines)

You can add inputs to the pipeline: [https://git.soton.ac.uk/aa7g23/cloud-app-backend/-/pipelines/new](https://git.soton.ac.uk/aa7g23/cloud-app-backend/-/pipelines/new)

## CI/CD Variables

These variables are defined in GitLab CI/CD settings: [https://git.soton.ac.uk/aa7g23/cloud-app-backend/-/settings/ci_cd#js-cicd-variables-settings](https://git.soton.ac.uk/aa7g23/cloud-app-backend/-/settings/ci_cd#js-cicd-variables-settings)
