import { gql } from "graphql-tag";

export const adminTypeDefs = gql`
  type FeatureFlag {
    id: ID!
    key: String!
    enabled: Boolean!
  }

  extend type Query {
    featureFlags: [FeatureFlag!]!
    accountTransactions(accountId: ID!, limit: Int): [JSON!]!
  }

  extend type Mutation {
    adminCreateCurrency(code: String!, name: String!, precision: Int): Boolean!
    adminToggleFlag(key: String!): FeatureFlag!
    adminSetUserRole(userId: ID!, role: String!): Boolean!
    adminLockAccount(accountId: ID!, locked: Boolean!): Boolean!
  }
`;
