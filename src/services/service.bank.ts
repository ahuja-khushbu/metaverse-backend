import mongoose from "mongoose";
import { BankAccount } from "../models/model.bankAccount.js";
import { Currency } from "../models/model.currency.js";
import { Transaction } from "../models/model.transaction.js";
import { AppError } from "../utils/error.js";
import { StatusCodes } from "http-status-codes";
import { wsBus } from "../ws/bus.js";

export async function ensureAccount(
  ownerId: string,
  ownerType: "user" | "vendor",
  currencyCode: string
) {
  const currency = await Currency.findOne({ code: currencyCode.toUpperCase() });
  if (!currency)
    throw new AppError("Currency not found", StatusCodes.NOT_FOUND);

  let acct = await BankAccount.findOne({
    owner: ownerId,
    ownerType,
    currency: currency._id,
  });
  if (!acct) {
    acct = await BankAccount.create({
      owner: ownerId,
      ownerType,
      currency: currency._id,
      balance: 0,
    });
  }
  return acct;
}

export async function getMyAccounts(ownerId: string) {
  return BankAccount.find({ owner: ownerId }).populate("currency").lean();
}

export async function listTransactions(accountId: string, limit = 20) {
  return Transaction.find({
    $or: [{ fromAccount: accountId }, { toAccount: accountId }],
  })
    .sort({ _id: -1 })
    .limit(limit)
    .lean();
}

export async function transfer(
  fromAccountId: string,
  toAccountId: string,
  amount: number,
  memo?: string
) {
  if (fromAccountId === toAccountId)
    throw new AppError(
      "Cannot transfer to same account",
      StatusCodes.BAD_REQUEST
    );

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const from = await BankAccount.findById(fromAccountId).session(session);
    const to = await BankAccount.findById(toAccountId).session(session);
    if (!from || !to)
      throw new AppError("Account not found", StatusCodes.NOT_FOUND);
    if (String(from.currency) !== String(to.currency))
      throw new AppError("Currency mismatch", StatusCodes.BAD_REQUEST);
    if (from.locked || to.locked)
      throw new AppError("Account locked", StatusCodes.LOCKED);
    if (from.balance < amount)
      throw new AppError("Insufficient funds", StatusCodes.BAD_REQUEST);

    from.balance -= amount;
    to.balance += amount;
    await from.save({ session });
    await to.save({ session });
    const tx = await Transaction.create(
      [
        {
          fromAccount: from._id,
          toAccount: to._id,
          currency: from.currency,
          amount,
          memo,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();
    wsBus.emit("bank.transfer", { fromAccountId, toAccountId, amount, memo });
    return tx[0];
  } catch (e) {
    await session.abortTransaction();
    session.endSession();
    throw e;
  }
}
