export const usersTypeDefs = `#graphql

  # ----- User Types ----- #

  type User {
    id: ID!
    firstName: String!
    lastName: String!
    email: String!
    mobileNumber: String
    isActive: Boolean!
    roleId: Int!
    role: Role!
    createdAt: String!
    updatedAt: String!
  }

  # ----- User Pagination ----- #

  type UserList {
    items: [User!]!
    total: Int!
    limit: Int!
    offset: Int!
  }

  # ----- User Responses ----- #

  type UserResponse {
    message: String!
    data: User!
  }

  type UserListResponse {
    message: String!
    data: UserList!
  }

  type DeleteUserResponse {
    message: String!
    data: Boolean!
  }

  # ----- User Inputs ----- #

  input CreateUserInput {
    firstName: String!
    lastName: String!
    email: String!
    password: String!
    mobileNumber: String
    roleId: Int!
    isActive: Boolean
  }

  input UpdateUserInput {
    firstName: String
    lastName: String
    email: String
    password: String
    mobileNumber: String
    roleId: Int
    isActive: Boolean
  }

  # ----- Queries ----- #

  type Query {
    me: UserResponse!
      @authenticated

    users(limit: Int = 20, offset: Int = 0): UserListResponse!
      @hasPermission(permission: "USER_READ")

    user(id: ID!): UserResponse!
      @hasPermission(permission: "USER_READ")
  }

  # ----- Mutations ----- #

  type Mutation {
    createUser(input: CreateUserInput!): UserResponse!
      @hasPermission(permission: "USER_CREATE")

    updateUser(id: ID!, input: UpdateUserInput!): UserResponse!
      @hasPermission(permission: "USER_UPDATE")

    deleteUser(id: ID!): DeleteUserResponse!
      @hasPermission(permission: "USER_DELETE")
  }

`;