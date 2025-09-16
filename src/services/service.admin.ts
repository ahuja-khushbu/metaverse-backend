import { StatusCodes } from "http-status-codes";
import { AppError } from "../utils/error.js";
import { Currency } from "../models/model.currency.js";
import { FeatureFlag } from "../models/model.featureFlag.js";
import { User } from "../models/model.user.js";
import { BankAccount } from "../models/model.bankAccount.js";

export async function adminCreateCurrency(input: {
  code: string;
  name: string;
  precision?: number;
}) {
  const exists = await Currency.findOne({ code: input.code.toUpperCase() });
  if (exists)
    throw new AppError("Currency already exists", StatusCodes.CONFLICT);
  return Currency.create({
    code: input.code.toUpperCase(),
    name: input.name,
    precision: input.precision ?? 2,
  });
}

export async function adminToggleFlag(key: string) {
  const flag = await FeatureFlag.findOneAndUpdate(
    { key },
    [{ $set: { enabled: { $not: "$enabled" } } }],
    { upsert: true, new: true }
  );
  return flag;
}

export async function adminSetUserRole(
  userId: string,
  role: "user" | "vendor" | "admin"
) {
  const user = await User.findByIdAndUpdate(userId, { role }, { new: true });
  if (!user) throw new AppError("User not found", StatusCodes.NOT_FOUND);
  return user;
}

export async function adminLockAccount(accountId: string, locked: boolean) {
  const acct = await BankAccount.findByIdAndUpdate(
    accountId,
    { locked },
    { new: true }
  );
  if (!acct) throw new AppError("Account not found", StatusCodes.NOT_FOUND);
  return acct;
}
