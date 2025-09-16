import { Currency } from "../models/model.currency.js";

export async function listCurrencies() {
  return Currency.find().lean();
}
