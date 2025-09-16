import Joi from "joi";

export const createVendorSchema = Joi.object({
  displayName: Joi.string().min(2).max(60).required(),
});
