export const familyDetailsTypeDefs = `#graphql

  # ----- Family Detail Types ----- #

  type FamilyDetail {
    id: ID!
    userId: Int!
    user: User!
    fatherName: String
    motherName: String
    maritalStatus: String
    createdAt: String!
    updatedAt: String!
  }

  # ----- Family Detail List ----- #

  type FamilyDetailList {
    items: [FamilyDetail!]!
    total: Int!
    limit: Int!
    offset: Int!
  }

  # ----- Family Detail Responses ----- #

  type FamilyDetailResponse {
    message: String!
    data: FamilyDetail!
  }

  type FamilyDetailListResponse {
    message: String!
    data: FamilyDetailList!
  }

  type DeleteFamilyDetailResponse {
    message: String!
    data: Boolean!
  }

  # ----- Family Detail Inputs ----- #

  input CreateFamilyDetailInput {
    userId: Int!
    fatherName: String
    motherName: String
    maritalStatus: String
  }

  input UpdateFamilyDetailInput {
    userId: Int
    fatherName: String
    motherName: String
    maritalStatus: String
  }

  # ----- Queries ----- #

  extend type Query {
    familyDetails(limit: Int = 20, offset: Int = 0): FamilyDetailListResponse!
      @hasPermission(permission: "FAMILY_DETAIL_READ")

    familyDetail(id: ID!): FamilyDetailResponse!
      @hasPermission(permission: "FAMILY_DETAIL_READ")
  }

  # ----- Mutations ----- #

  extend type Mutation {
    createFamilyDetail(input: CreateFamilyDetailInput!): FamilyDetailResponse!
      @hasPermission(permission: "FAMILY_DETAIL_CREATE")

    updateFamilyDetail(id: ID!, input: UpdateFamilyDetailInput!): FamilyDetailResponse!
      @hasPermission(permission: "FAMILY_DETAIL_UPDATE")

    deleteFamilyDetail(id: ID!): DeleteFamilyDetailResponse!
      @hasPermission(permission: "FAMILY_DETAIL_DELETE")
  }

`;