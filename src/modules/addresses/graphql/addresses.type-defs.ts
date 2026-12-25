export const addressesTypeDefs = `#graphql

  # ----- Address Types ----- #

  type Address {
    id: ID!
    userId: Int!
    user: User!
    addressLine1: String!
    addressLine2: String
    city: String!
    state: String!
    country: String!
    postalCode: String!
    createdAt: String!
    updatedAt: String!
  }

  # ----- Address List ----- #

  type AddressList {
    items: [Address!]!
    total: Int!
    limit: Int!
    offset: Int!
  }

  # ----- Address Responses ----- #

  type AddressResponse {
    message: String!
    data: Address!
  }

  type AddressListResponse {
    message: String!
    data: AddressList!
  }

  type DeleteAddressResponse {
    message: String!
    data: Boolean!
  }

  # ----- Address Inputs ----- #

  input CreateAddressInput {
    userId: Int!
    addressLine1: String!
    addressLine2: String
    city: String!
    state: String!
    country: String!
    postalCode: String!
  }

  input UpdateAddressInput {
    userId: Int
    addressLine1: String
    addressLine2: String
    city: String
    state: String
    country: String
    postalCode: String
  }

  # ----- Queries ----- #

  extend type Query {
    addresses(limit: Int = 20, offset: Int = 0): AddressListResponse!
      @hasPermission(permission: "ADDRESS_READ")

    address(id: ID!): AddressResponse!
      @hasPermission(permission: "ADDRESS_READ")
  }

  # ----- Mutations ----- #

  extend type Mutation {
    createAddress(input: CreateAddressInput!): AddressResponse!
      @hasPermission(permission: "ADDRESS_CREATE")

    updateAddress(id: ID!, input: UpdateAddressInput!): AddressResponse!
      @hasPermission(permission: "ADDRESS_UPDATE")

    deleteAddress(id: ID!): DeleteAddressResponse!
      @hasPermission(permission: "ADDRESS_DELETE")
  }

`;