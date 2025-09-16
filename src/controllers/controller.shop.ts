import { NextFunction, Request, Response } from "express";
import {
  addListing,
  createShop,
  listShops,
  purchase,
} from "../services/service.shop.js";

export async function createShopCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const s = await createShop(req.user!.sub, req.body.name, req.body.location);
    res.status(201).json({ ok: true, shop: s });
  } catch (e) {
    next(e);
  }
}

export async function addListingCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const s = await addListing(req.user!.sub, req.body);
    res.json({ ok: true, shop: s });
  } catch (e) {
    next(e);
  }
}

export async function listShopsCtl(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const list = await listShops();
    res.json({ ok: true, shops: list });
  } catch (e) {
    next(e);
  }
}

export async function purchaseCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const out = await purchase(req.user!.sub, req.body);
    res.status(201).json({ ok: true, ...out });
  } catch (e) {
    next(e);
  }
}
