resource "azurerm_resource_group" "default" {
  name     = "cw2"
  location = "francecentral"
}

# Key Vault
resource "azurerm_key_vault" "cw2_keys" {
  name                = "cw2-keys"
  location            = azurerm_resource_group.default.location
  resource_group_name = azurerm_resource_group.default.name
  tenant_id           = var.tenant_id
  sku_name            = "standard"
}
data "azurerm_key_vault_secret" "azure_web_jobs_storage" {
  name         = "AzureWebJobsStorage"
  key_vault_id = azurerm_key_vault.cw2_keys.id
}

resource "azurerm_storage_account" "sipnshare" {
  name                     = "sipnshare"
  resource_group_name      = azurerm_resource_group.default.name
  location                 = azurerm_resource_group.default.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
}

resource "azurerm_storage_account" "cw2b59e" {
  name                     = "cw2b59e"
  resource_group_name      = azurerm_resource_group.default.name
  location                 = azurerm_resource_group.default.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
}

# Cosmos DB Account
resource "azurerm_cosmosdb_account" "sip_n_share" {
  name                = "sip-n-share"
  location            = azurerm_resource_group.default.location
  resource_group_name = azurerm_resource_group.default.name
  offer_type          = "Standard"
  kind                = "GlobalDocumentDB"
  tags = {
    defaultExperience    = "Core (SQL)"
    hidden-workload-type = "Learning"
  }

  consistency_policy {
    consistency_level = "Session"
  }

  geo_location {
    location          = azurerm_resource_group.default.location
    failover_priority = 0
  }
}

resource "azurerm_communication_service" "sip_n_share" {
  name                = "sip-n-share"
  resource_group_name = azurerm_resource_group.default.name
  data_location       = "Europe"
}

resource "azurerm_service_plan" "sip_n_share" {
  name                = "ASP-cw2-84f0"
  resource_group_name = azurerm_resource_group.default.name
  location            = azurerm_resource_group.default.location
  os_type             = "Linux"
  sku_name            = "FC1"
}

resource "azurerm_linux_function_app" "sip_n_share" {
  name                                           = "sip-n-share"
  resource_group_name                            = azurerm_resource_group.default.name
  location                                       = azurerm_resource_group.default.location
  service_plan_id                                = azurerm_service_plan.sip_n_share.id
  storage_key_vault_secret_id                    = data.azurerm_key_vault_secret.azure_web_jobs_storage.id
  builtin_logging_enabled                        = false
  client_certificate_mode                        = "Required"
  webdeploy_publish_basic_authentication_enabled = false

  identity {
    type = "SystemAssigned"
  }

  lifecycle {
    ignore_changes = [
      app_settings,
      auth_settings_v2,
      sticky_settings,
    ]
  }

  site_config {
    cors {
      allowed_origins = [
        "https://portal.azure.com",
      ]
      support_credentials = false
    }
  }
}

resource "azurerm_cognitive_account" "sipnshare_openai" {
  name                = "sipnshare-openai"
  location            = azurerm_resource_group.default.location
  resource_group_name = azurerm_resource_group.default.name
  kind                = "AIServices"
  sku_name            = "S0"

  custom_subdomain_name      = "sipnshare-openai"
  project_management_enabled = true

  network_acls {
    default_action = "Allow"
    ip_rules       = []
  }

  storage {
    storage_account_id = azurerm_storage_account.sipnshare.id
  }

  identity {
    type         = "SystemAssigned"
    identity_ids = []
  }
}

resource "azapi_resource" "sipnshare_openai_project" {
  type      = "Microsoft.CognitiveServices/accounts/projects@2025-04-01-preview"
  name      = "sipnshare-openai"
  parent_id = azurerm_cognitive_account.sipnshare_openai.id

  body = {
    properties = {}
  }

  identity {
    type         = "SystemAssigned"
    identity_ids = []
  }

}

resource "azurerm_cognitive_deployment" "phi_4" {
  name                       = "Phi-4"
  cognitive_account_id       = azurerm_cognitive_account.sipnshare_openai.id
  dynamic_throttling_enabled = false
  rai_policy_name            = "Microsoft.DefaultV2"

  model {
    format  = "Microsoft"
    name    = "Phi-4"
    version = "7"
  }

  sku {
    name     = "GlobalStandard"
    capacity = 1
  }

  version_upgrade_option = "OnceNewDefaultVersionAvailable"
}
