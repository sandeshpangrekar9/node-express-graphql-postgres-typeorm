export const permissionsTypeDefs = `#graphql

  # ----- Permission Types ----- #

  type Permission {
    id: ID!
    permissionName: String!
    description: String
    createdAt: String!
    updatedAt: String!
  }

  # ----- Permission List ----- #

  type PermissionList {
    items: [Permission!]!
    total: Int!
    limit: Int!
    offset: Int!
  }

  # ----- Permission Responses ----- #

  type PermissionResponse {
    message: String!
    data: Permission!
  }

  type PermissionListResponse {
    message: String!
    data: PermissionList!
  }

  type DeletePermissionResponse {
    message: String!
    data: Boolean!
  }

  # ----- Permission Inputs ----- #

  input CreatePermissionInput {
    permissionName: String!
    description: String
  }

  input UpdatePermissionInput {
    permissionName: String
    description: String
  }

  # ----- Queries ----- #

  extend type Query {
    permissions(limit: Int = 20, offset: Int = 0): PermissionListResponse!
      @hasPermission(permission: "PERMISSION_READ")

    permission(id: ID!): PermissionResponse!
      @hasPermission(permission: "PERMISSION_READ")
  }

  # ----- Mutations ----- #

  extend type Mutation {
    createPermission(input: CreatePermissionInput!): PermissionResponse!
      @hasPermission(permission: "PERMISSION_CREATE")

    updatePermission(id: ID!, input: UpdatePermissionInput!): PermissionResponse!
      @hasPermission(permission: "PERMISSION_UPDATE")

    deletePermission(id: ID!): DeletePermissionResponse!
      @hasPermission(permission: "PERMISSION_DELETE")
  }

`;