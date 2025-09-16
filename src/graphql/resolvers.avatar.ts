import {
  createAvatar,
  listMyAvatars,
  updateAvatarTraits,
  equipItem,
  unequipItem,
} from "../services/service.avatar.js";

export const avatarResolvers = {
  Query: {
    myAvatars: (_: any, __: any, ctx: any) => {
      if (!ctx.user) return [];
      return listMyAvatars(ctx.user.sub);
    },
  },
  Mutation: {
    createAvatar: (_: any, { heroName, traits }: any, ctx: any) => {
      if (!ctx.user) throw new Error("Unauthorized");
      return createAvatar(ctx.user.sub, heroName, traits ?? {});
    },
    updateAvatarTraits: (_: any, { avatarId, traits }: any, ctx: any) => {
      if (!ctx.user) throw new Error("Unauthorized");
      return updateAvatarTraits(ctx.user.sub, avatarId, traits);
    },
    equipItem: (_: any, { avatarId, itemId }: any, ctx: any) => {
      if (!ctx.user) throw new Error("Unauthorized");
      return equipItem(ctx.user.sub, avatarId, itemId);
    },
    unequipItem: (_: any, { avatarId, itemId }: any, ctx: any) => {
      if (!ctx.user) throw new Error("Unauthorized");
      return unequipItem(ctx.user.sub, avatarId, itemId);
    },
  },
  Avatar: {
    id: (a: any) => String(a._id),
  },
};
