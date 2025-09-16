import { gql } from "graphql-tag";

export const authTypeDefs = gql`
  type AuthUser {
    id: ID!
    email: String!
    name: String!
    role: String!
  }
  type AuthPayload {
    token: String!
    user: AuthUser!
  }

  extend type Query {
    meAuth: AuthUser
  }

  input RegisterInput {
    email: String!
    name: String!
    password: String!
    role: String
  }
  input LoginInput {
    email: String!
    password: String!
  }

  extend type Mutation {
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
  }
`;
