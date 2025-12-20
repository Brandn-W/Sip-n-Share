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
  storage_account_name                           = azurerm_storage_account.cw2b59e.name
  storage_account_access_key                     = azurerm_storage_account.cw2b59e.primary_access_key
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
