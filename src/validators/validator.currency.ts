import Joi from "joi";

export const createCurrencySchema = Joi.object({
  code: Joi.string().uppercase().min(2).max(8).required(),
  name: Joi.string().min(2).max(40).required(),
  precision: Joi.number().integer().min(0).max(8).default(2),
});
