import Joi from "joi";

export const ensureAccountSchema = Joi.object({
  currencyCode: Joi.string().uppercase().required(),
});

export const transferSchema = Joi.object({
  fromAccountId: Joi.string().required(),
  toAccountId: Joi.string().required(),
  amount: Joi.number().positive().required(),
  memo: Joi.string().max(120).allow("", null),
});
