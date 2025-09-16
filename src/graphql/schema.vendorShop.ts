import { gql } from "graphql-tag";
export const vendorShopTypeDefs = gql`
  type Vendor {
    id: ID!
    displayName: String!
    rating: Float!
  }
  type ShopItem {
    itemRef: ID!
    price: Float!
    stock: Int!
    currency: ID!
  }
  type Shop {
    id: ID!
    name: String!
    vendor: Vendor!
    items: [ShopItem!]!
  }

  extend type Query {
    vendors: [Vendor!]!
    shops: [Shop!]!
  }

  extend type Mutation {
    createVendor(displayName: String!): Vendor!
    createShop(name: String!, lat: Float, lng: Float): Shop!
    addListing(
      shopId: ID!
      itemName: String!
      itemCategory: String
      price: Float!
      currencyCode: String!
      stock: Int!
      metadata: JSON
    ): Shop!
    purchase(shopId: ID!, listingIndex: Int!, quantity: Int!): Boolean!
  }
`;
