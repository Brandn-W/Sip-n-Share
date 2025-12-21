locals {
  gitlab_deployer_roles = [
    "roles/artifactregistry.writer",
    "roles/cloudbuild.builds.editor",
    "roles/serviceusage.serviceUsageConsumer",
    "roles/storage.admin",
    "roles/viewer",
    "roles/run.developer",
  ]
  impersonation_roles = [
    "roles/iam.serviceAccountTokenCreator",
    "roles/iam.serviceAccountUser",
  ]
  default_compute_roles = [
    "roles/artifactregistry.writer",
    "roles/logging.logWriter",
    "roles/storage.admin",
  ]
}

data "google_project" "current" {
  project_id = var.project_id
}


resource "google_cloud_run_service" "default" {
  name     = "frontend"
  location = var.region
  template {
    metadata {
      annotations = {
        "autoscaling.knative.dev/maxScale" = "1"
      }
    }
  }

  lifecycle {
    ignore_changes = [
      template[0].metadata[0].annotations["run.googleapis.com/client-name"],
      template[0].metadata[0].annotations["run.googleapis.com/client-version"],
    ]
  }
}

resource "google_artifact_registry_repository" "default" {
  cleanup_policy_dry_run = true
  description            = "Docker build artifacts"
  location               = var.region
  repository_id          = "sip-n-share"
  format                 = "Docker"
}

resource "google_service_account" "gitlab_deployer" {
  account_id   = "gitlab-deployer"
  display_name = "Gitlab Deployer"
  description  = "Service account for Gitlab CI/CD"
}

resource "google_project_iam_member" "gitlab_deployer_roles" {
  for_each = toset(local.gitlab_deployer_roles)

  project = var.project_id
  role    = each.key
  member  = "serviceAccount:${google_service_account.gitlab_deployer.email}"
}

data "google_compute_default_service_account" "default" {
  project = var.project_id
}

resource "google_service_account_iam_member" "gitlab_deployer_impersonation" {
  for_each           = toset(local.impersonation_roles)
  service_account_id = data.google_compute_default_service_account.default.name

  role   = each.key
  member = "serviceAccount:${google_service_account.gitlab_deployer.email}"
}

resource "google_project_iam_member" "default_compute_roles" {
  for_each = toset(local.default_compute_roles)

  project = var.project_id
  role    = each.key
  member  = "serviceAccount:${data.google_compute_default_service_account.default.email}"
}

resource "google_iam_workload_identity_pool" "ci_pool" {
  workload_identity_pool_id = "gitlab"
  display_name              = "Gitlab Workload Pool"
  description               = "Pool for Gitlab CI/CD systems"
}

resource "google_iam_workload_identity_pool_provider" "gitlab" {
  workload_identity_pool_id          = google_iam_workload_identity_pool.ci_pool.workload_identity_pool_id
  workload_identity_pool_provider_id = "gitlab-repo"
  display_name                       = "Gitlab Repository OIDC"
  description                        = "Gitlab Repository OIDC provider"

  oidc {
    issuer_uri = var.oidc_issuer_uri
  }

  attribute_mapping = {
    "google.subject"       = "assertion.sub"
    "attribute.project_id" = "assertion.project_id"
  }
  attribute_condition = "attribute.project_id == \"13934\""
}

resource "google_service_account_iam_member" "gitlab_deployer_wif_binding" {
  service_account_id = google_service_account.gitlab_deployer.name
  role               = "roles/iam.workloadIdentityUser"

  member = "principalSet://iam.googleapis.com/projects/${data.google_project.current.number}/locations/global/workloadIdentityPools/${google_iam_workload_identity_pool.ci_pool.workload_identity_pool_id}/*"
}

resource "google_project_service" "secretmanager" {
  project = var.project_id
  service = "secretmanager.googleapis.com"

  disable_on_destroy = true
}

resource "google_compute_instance" "gitlab_runner" {
  name         = "gitlab-runner"
  machine_type = "e2-micro"
  zone         = var.zone
  project      = var.project_id

  boot_disk {
    initialize_params {

      image = "debian-cloud/debian-12"
      size  = 10
      type  = "pd-standard"
    }
  }

  network_interface {
    network = "default"
    access_config {}
  }

  tags = ["gitlab-runner"]

  metadata = {
    enable-oslogin = "TRUE"
  }
  scheduling {
    provisioning_model          = "SPOT"
    preemptible                 = true
    automatic_restart           = false
    instance_termination_action = "STOP"
  }
}
