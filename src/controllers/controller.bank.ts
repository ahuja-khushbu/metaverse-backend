import { NextFunction, Request, Response } from "express";
import {
  ensureAccount,
  getMyAccounts,
  listTransactions,
  transfer,
} from "../services/service.bank.js";

export async function ensureAccountCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const acct = await ensureAccount(
      req.user!.sub,
      "user",
      req.body.currencyCode
    );
    res.status(201).json({ ok: true, account: acct });
  } catch (e) {
    next(e);
  }
}

export async function listAccountsCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const list = await getMyAccounts(req.user!.sub);
    res.json({ ok: true, accounts: list });
  } catch (e) {
    next(e);
  }
}

export async function transferCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tx = await transfer(
      req.body.fromAccountId,
      req.body.toAccountId,
      req.body.amount,
      req.body.memo
    );
    res.status(201).json({ ok: true, tx });
  } catch (e) {
    next(e);
  }
}

export async function listTransactionsCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const accountId = String(req.query.accountId ?? "");
    const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 20)));
    const txs = await listTransactions(accountId, limit);
    res.json({ ok: true, transactions: txs });
  } catch (e) {
    next(e);
  }
}
