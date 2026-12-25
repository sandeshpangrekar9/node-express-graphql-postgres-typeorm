import { makeExecutableSchema } from '@graphql-tools/schema';
import { mergeResolvers } from '@graphql-tools/merge';

// ----- GraphQL Directives ----- //
import { authorizationTypeDefs } from './directives/authorization.type-defs.js';

// Users
import { usersTypeDefs } from '../modules/users/graphql/users.type-defs.js';
import { usersResolvers } from '../modules/users/graphql/users.resolvers.js';

// Roles
import { rolesTypeDefs } from '../modules/roles/graphql/roles.type-defs.js';
import { rolesResolvers } from '../modules/roles/graphql/roles.resolvers.js';

// Permissions
import { permissionsTypeDefs } from '../modules/permissions/graphql/permissions.type-defs.js';
import { permissionsResolvers } from '../modules/permissions/graphql/permissions.resolvers.js';

// Role Permissions
import { rolePermissionsTypeDefs } from '../modules/role-permissions/graphql/role-permissions.type-defs.js';
import { rolePermissionsResolvers } from '../modules/role-permissions/graphql/role-permissions.resolvers.js';

// Addresses
import { addressesTypeDefs } from '../modules/addresses/graphql/addresses.type-defs.js';
import { addressesResolvers } from '../modules/addresses/graphql/addresses.resolvers.js';

// Family Details
import { familyDetailsTypeDefs } from '../modules/family-details/graphql/family-details.type-defs.js';
import { familyDetailsResolvers } from '../modules/family-details/graphql/family-details.resolvers.js';

// Auth
import { authTypeDefs } from '../modules/auth/graphql/auth.type-defs.js';
import { authResolvers } from '../modules/auth/graphql/auth.resolvers.js';

// ----- GraphQL Type Definitions ----- //

export const typeDefs = [
  authorizationTypeDefs,
  usersTypeDefs,
  rolesTypeDefs,
  permissionsTypeDefs,
  rolePermissionsTypeDefs,
  addressesTypeDefs,
  familyDetailsTypeDefs,
  authTypeDefs,
];

// ----- GraphQL Resolvers ----- //

export const resolvers = mergeResolvers([
  usersResolvers,
  rolesResolvers,
  permissionsResolvers,
  rolePermissionsResolvers,
  addressesResolvers,
  familyDetailsResolvers,
  authResolvers,
]);

// ----- GraphQL Schema ----- //

export const schema = makeExecutableSchema({
  typeDefs,
  resolvers,
});