export const rolesTypeDefs = `#graphql

  # ----- Role Types ----- #

  type Role {
    id: ID!
    roleName: String!
    description: String
    isActive: Boolean!
    createdAt: String!
    updatedAt: String!
  }

  # ----- Role List ----- #

  type RoleList {
    items: [Role!]!
    total: Int!
    limit: Int!
    offset: Int!
  }

  # ----- Role Responses ----- #

  type RoleResponse {
    message: String!
    data: Role!
  }

  type RoleListResponse {
    message: String!
    data: RoleList!
  }

  type DeleteRoleResponse {
    message: String!
    data: Boolean!
  }

  # ----- Role Inputs ----- #

  input CreateRoleInput {
    roleName: String!
    description: String
    isActive: Boolean
  }

  input UpdateRoleInput {
    roleName: String
    description: String
    isActive: Boolean
  }

  # ----- Queries ----- #

  extend type Query {
    roles(limit: Int = 20, offset: Int = 0): RoleListResponse!
      @hasPermission(permission: "ROLE_READ")

    role(id: ID!): RoleResponse!
      @hasPermission(permission: "ROLE_READ")
  }

  # ----- Mutations ----- #

  extend type Mutation {
    createRole(input: CreateRoleInput!): RoleResponse!
      @hasPermission(permission: "ROLE_CREATE")

    updateRole(id: ID!, input: UpdateRoleInput!): RoleResponse!
      @hasPermission(permission: "ROLE_UPDATE")

    deleteRole(id: ID!): DeleteRoleResponse!
      @hasPermission(permission: "ROLE_DELETE")
  }

`;