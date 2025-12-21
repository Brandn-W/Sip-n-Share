data "azurerm_subscription" "current" {}

locals {
  management_plane_roles = {
    subscription   = { scope = data.azurerm_subscription.current.id, name = "Subscription" }
    resource_group = { scope = azurerm_resource_group.default.id, name = "Resource Group" }
  }

  data_plane_roles = {
    key_vault_data = { scope = azurerm_key_vault.cw2_keys.id, role = "Key Vault Administrator", name = "Key Vault - Administrator" }
  }
}

resource "azurerm_role_assignment" "management_plane_resources" {
  for_each = {
    for combo in flatten([
      for resource_key, resource in local.management_plane_roles : [
        for owner_email, owner_id in var.owners : {
          key          = "${resource_key}_${owner_email}"
          scope        = resource.scope
          principal_id = owner_id
          description  = "Owner access for ${owner_email} on ${resource.name}"
        } if owner_email != "azure-cli"
      ]
    ]) : combo.key => combo
  }

  scope                = each.value.scope
  role_definition_name = "Owner"
  principal_id         = each.value.principal_id
  description          = each.value.description
}

resource "azurerm_role_assignment" "data_plane_resources" {
  for_each = {
    for combo in flatten([
      for role_key, role_config in local.data_plane_roles : [
        for owner_email, owner_id in var.owners : {
          key          = "${role_key}_${owner_email}"
          scope        = role_config.scope
          role         = role_config.role
          principal_id = owner_id
          description  = "${role_config.name} access for ${owner_email}"
        }
      ]
    ]) : combo.key => combo
  }

  scope                = each.value.scope
  role_definition_name = each.value.role
  principal_id         = each.value.principal_id
  description          = each.value.description
}
