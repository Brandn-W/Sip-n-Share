variable "project_id" {
  type    = string
  default = "sip-n-share"
}

variable "region" {
  type    = string
  default = "europe-west1"
}

variable "zone" {
  type    = string
  default = "europe-west1-b"
}

variable "oidc_issuer_uri" {
  type    = string
  default = "https://git.soton.ac.uk"
}

variable "subscription_id" {
  type    = string
  default = "c4e76329-6bb0-4cf1-8935-f5306ee99f92"
}

variable "tenant_id" {
  type        = string
  description = "Azure Tenant ID"
  default     = "4a5378f9-29f4-4d3e-be89-669d03ada9d8"
}
