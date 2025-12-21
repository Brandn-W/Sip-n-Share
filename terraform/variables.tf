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

variable "owners" {
  type        = map(string)
  description = "Map of email addresses to Azure AD Object IDs for Owner permissions"
  default = {
    "aa7g23@soton.ac.uk"   = "524f0620-c418-4b0b-9784-3dd9565aaf38"
    "bzrw1n22@soton.ac.uk" = "b1e28614-a94a-4642-88e5-01488996ee97"
    "cp2n23@soton.ac.uk"   = "a0851471-f2f2-4c6d-b3a9-bafb39b41978"
    "dh3g23@soton.ac.uk"   = "3a6a8791-0a5b-4c5d-9482-b6e2f7ebca80"
    "pg1n23@soton.ac.uk"   = "bbb23491-8f22-414e-a8e4-be3e9d354244"
    "th6n23@soton.ac.uk"   = "5189aaef-806e-4538-94fe-67a77e8837e7"
    # This is the Azure CLI service principal Object ID
    "azure-cli" = "34fd89f3-3668-41b1-8090-2c34d61ecf62"
  }
}
