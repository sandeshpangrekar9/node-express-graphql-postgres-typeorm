export const rolePermissionsTypeDefs = `#graphql

  # ----- Role Permission Types ----- #

  type RolePermission {
    id: ID!
    roleId: Int!
    permissionId: Int!
    role: Role!
    permission: Permission!
    createdAt: String!
    updatedAt: String!
  }

  # ----- Role Permission List ----- #

  type RolePermissionList {
    items: [RolePermission!]!
    total: Int!
    limit: Int!
    offset: Int!
  }

  # ----- Role Permission Responses ----- #

  type RolePermissionResponse {
    message: String!
    data: RolePermission!
  }

  type RolePermissionListResponse {
    message: String!
    data: RolePermissionList!
  }

  type DeleteRolePermissionResponse {
    message: String!
    data: Boolean!
  }

  # ----- Role Permission Inputs ----- #

  input CreateRolePermissionInput {
    roleId: Int!
    permissionId: Int!
  }

  input UpdateRolePermissionInput {
    roleId: Int
    permissionId: Int
  }

  # ----- Queries ----- #

  extend type Query {
    rolePermissions(limit: Int = 20, offset: Int = 0): RolePermissionListResponse!
      @hasPermission(permission: "ROLE_PERMISSION_READ")

    rolePermission(id: ID!): RolePermissionResponse!
      @hasPermission(permission: "ROLE_PERMISSION_READ")
  }

  # ----- Mutations ----- #

  extend type Mutation {
    createRolePermission(input: CreateRolePermissionInput!): RolePermissionResponse!
      @hasPermission(permission: "ROLE_PERMISSION_CREATE")

    updateRolePermission(id: ID!, input: UpdateRolePermissionInput!): RolePermissionResponse!
      @hasPermission(permission: "ROLE_PERMISSION_UPDATE")

    deleteRolePermission(id: ID!): DeleteRolePermissionResponse!
      @hasPermission(permission: "ROLE_PERMISSION_DELETE")
  }

`;