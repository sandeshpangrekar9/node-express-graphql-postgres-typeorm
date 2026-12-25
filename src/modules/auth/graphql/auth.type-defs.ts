export const authTypeDefs = `#graphql

  # ----- Auth User ----- #

  type AuthUser {
    id: ID!
    firstName: String!
    lastName: String!
    email: String!
    roleId: Int!
  }

  # ----- Auth Response ----- #

  type AuthPayload {
    accessToken: String!
    tokenType: String!
    expiresIn: String!
    user: AuthUser!
  }

  # ----- Login Response ----- #

  type LoginResponse {
    message: String!
    data: AuthPayload!
  }

  # ----- Auth Inputs ----- #

  input LoginInput {
    email: String!
    password: String!
  }

  # ----- Mutations ----- #

  extend type Mutation {
    login(input: LoginInput!): LoginResponse!
      @public
  }

`;