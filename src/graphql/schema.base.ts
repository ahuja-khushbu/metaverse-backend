import { gql } from "graphql-tag";
export const baseTypeDefs = gql`
  scalar JSON
  type Health {
    ok: Boolean!
    time: String!
    version: String!
    ready: Boolean!
  }
  type Query {
    health: Health!
  }
  type Mutation {
    _noop: Boolean
  }
`;
