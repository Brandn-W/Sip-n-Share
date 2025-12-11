data "azurerm_subscription" "current" {}

resource "azurerm_role_assignment" "subscription_owners" {
  for_each             = var.owners
  scope                = data.azurerm_subscription.current.id
  role_definition_name = "Owner"
  principal_id         = each.value
  description          = "Owner access for ${each.key} at subscription level"
}

resource "azurerm_role_assignment" "resource_group_owners" {
  for_each             = var.owners
  scope                = azurerm_resource_group.default.id
  role_definition_name = "Owner"
  principal_id         = each.value
  description          = "Owner access for ${each.key} at resource group level"
}

resource "azurerm_role_assignment" "key_vault_owners" {
  for_each             = var.owners
  scope                = azurerm_key_vault.cw2_keys.id
  role_definition_name = "Owner"
  principal_id         = each.value
  description          = "Owner access for ${each.key} on Key Vault"
}

resource "azurerm_role_assignment" "storage_sipnshare_owners" {
  for_each             = var.owners
  scope                = azurerm_storage_account.sipnshare.id
  role_definition_name = "Owner"
  principal_id         = each.value
  description          = "Owner access for ${each.key} on Storage Account (sipnshare)"
}

resource "azurerm_role_assignment" "storage_cw2b59e_owners" {
  for_each             = var.owners
  scope                = azurerm_storage_account.cw2b59e.id
  role_definition_name = "Owner"
  principal_id         = each.value
  description          = "Owner access for ${each.key} on Storage Account (cw2b59e)"
}

resource "azurerm_role_assignment" "cosmosdb_owners" {
  for_each             = var.owners
  scope                = azurerm_cosmosdb_account.sip_n_share.id
  role_definition_name = "Owner"
  principal_id         = each.value
  description          = "Owner access for ${each.key} on Cosmos DB"
}

resource "azurerm_role_assignment" "communication_owners" {
  for_each             = var.owners
  scope                = azurerm_communication_service.sip_n_share.id
  role_definition_name = "Owner"
  principal_id         = each.value
  description          = "Owner access for ${each.key} on Communication Service"
}

resource "azurerm_role_assignment" "service_plan_owners" {
  for_each             = var.owners
  scope                = azurerm_service_plan.sip_n_share.id
  role_definition_name = "Owner"
  principal_id         = each.value
  description          = "Owner access for ${each.key} on Service Plan"
}

resource "azurerm_role_assignment" "function_app_owners" {
  for_each             = var.owners
  scope                = azurerm_linux_function_app.sip_n_share.id
  role_definition_name = "Owner"
  principal_id         = each.value
  description          = "Owner access for ${each.key} on Function App"
}
