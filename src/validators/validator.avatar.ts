import Joi from "joi";

export const createAvatarSchema = Joi.object({
  heroName: Joi.string().min(2).max(50).required(),
  traits: Joi.object().unknown(true).default({}),
});

export const updateTraitsSchema = Joi.object({
  traits: Joi.object().unknown(true).required(),
});

export const equipItemSchema = Joi.object({
  avatarId: Joi.string().required(),
  itemId: Joi.string().required(),
});

export const unequipItemSchema = Joi.object({
  avatarId: Joi.string().required(),
  itemId: Joi.string().required(),
});
