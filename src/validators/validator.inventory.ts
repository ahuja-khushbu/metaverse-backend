import Joi from "joi";

export const addItemSchema = Joi.object({
  name: Joi.string().min(2).max(60).required(),
  category: Joi.string()
    .valid("cosmetic", "consumable", "tool")
    .default("cosmetic"),
  metadata: Joi.object().unknown(true).default({}),
  quantity: Joi.number().integer().min(1).default(1),
  tradable: Joi.boolean().default(true),
});

export const consumeItemSchema = Joi.object({
  itemId: Joi.string().required(),
  qty: Joi.number().integer().min(1).default(1),
});
