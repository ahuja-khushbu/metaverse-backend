import { gql } from "graphql-tag";
export const inventoryTypeDefs = gql`
  type InventoryItem {
    id: ID!
    name: String!
    category: String!
    quantity: Int!
    metadata: JSON
    tradable: Boolean!
  }
  extend type Query {
    myInventory: [InventoryItem!]!
  }
  extend type Mutation {
    addInventoryItem(
      name: String!
      category: String
      quantity: Int
      metadata: JSON
      tradable: Boolean
    ): InventoryItem!
    consumeInventoryItem(itemId: ID!, qty: Int!): InventoryItem!
  }
`;
