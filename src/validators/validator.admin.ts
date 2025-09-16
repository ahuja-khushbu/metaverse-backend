import Joi from "joi";

export const setUserRoleSchema = Joi.object({
  userId: Joi.string().required(),
  role: Joi.string().valid("user", "vendor", "admin").required(),
});

export const lockAccountSchema = Joi.object({
  accountId: Joi.string().required(),
  locked: Joi.boolean().required(),
});
