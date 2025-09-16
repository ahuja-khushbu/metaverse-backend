import { NextFunction, Request, Response } from 'express';
import { listCurrencies } from '../services/service.currency.js';

export async function listCurrenciesCtl(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await listCurrencies();
    res.json({ ok: true, currencies: data });
  } catch (e) { next(e); }
}
