import { gql } from "graphql-tag";
export const avatarTypeDefs = gql`
  type Avatar {
    id: ID!
    heroName: String!
    traits: JSON
    equippedItemIds: [ID!]!
  }
  extend type Query {
    myAvatars: [Avatar!]!
  }
  extend type Mutation {
    createAvatar(heroName: String!, traits: JSON): Avatar!
    updateAvatarTraits(avatarId: ID!, traits: JSON!): Avatar!
    equipItem(avatarId: ID!, itemId: ID!): Avatar!
    unequipItem(avatarId: ID!, itemId: ID!): Avatar!
  }
`;
