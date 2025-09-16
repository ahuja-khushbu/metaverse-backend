import Joi from "joi";

export const registerSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
  name: Joi.string().min(2).max(60).required(),
  password: Joi.string().min(8).max(128).required(),
  role: Joi.string().valid("user", "vendor", "admin").default("user"),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().min(8).max(128).required(),
});
