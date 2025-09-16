import Joi from "joi";

export const createShopSchema = Joi.object({
  name: Joi.string().min(2).max(60).required(),
  location: Joi.object({ lat: Joi.number(), lng: Joi.number() }).default({}),
});

export const addListingSchema = Joi.object({
  shopId: Joi.string().required(),
  itemName: Joi.string().min(2).max(60).required(),
  itemCategory: Joi.string()
    .valid("cosmetic", "consumable", "tool")
    .default("cosmetic"),
  price: Joi.number().min(0).required(),
  currencyCode: Joi.string().uppercase().required(),
  stock: Joi.number().integer().min(0).default(0),
  metadata: Joi.object().unknown(true).default({}),
});

export const purchaseSchema = Joi.object({
  shopId: Joi.string().required(),
  listingIndex: Joi.number().integer().min(0).required(),
  quantity: Joi.number().integer().min(1).default(1),
});
