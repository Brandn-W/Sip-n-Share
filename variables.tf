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
