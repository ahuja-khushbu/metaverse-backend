import { gql } from "graphql-tag";
export const currencyTypeDefs = gql`
  type Currency {
    id: ID!
    code: String!
    name: String!
    precision: Int!
  }
  type BankAccount {
    id: ID!
    balance: Float!
    currency: Currency!
  }
  extend type Query {
    currencies: [Currency!]!
    myAccounts: [BankAccount!]!
  }
  extend type Mutation {
    ensureMyAccount(currencyCode: String!): BankAccount!
    transfer(
      fromAccountId: ID!
      toAccountId: ID!
      amount: Float!
      memo: String
    ): Boolean!
  }
`;
