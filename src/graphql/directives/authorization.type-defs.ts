// ----- Authorization Directive Type Definitions ----- //

export const authorizationTypeDefs = /* GraphQL */ `
  directive @public on FIELD_DEFINITION

  directive @authenticated on FIELD_DEFINITION

  directive @hasPermission(permission: String!) on FIELD_DEFINITION
`;