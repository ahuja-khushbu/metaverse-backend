import { NextFunction, Request, Response } from "express";
import {
  addItem,
  listMyInventory,
  consumeItem,
} from "../services/service.inventory.js";

export async function addItemCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const it = await addItem(req.user!.sub, req.body);
    res.status(201).json({ ok: true, item: it });
  } catch (e) {
    next(e);
  }
}

export async function listMyInventoryCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const list = await listMyInventory(req.user!.sub);
    res.json({ ok: true, items: list });
  } catch (e) {
    next(e);
  }
}

export async function consumeItemCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const it = await consumeItem(req.user!.sub, req.body.itemId, req.body.qty);
    res.json({ ok: true, item: it });
  } catch (e) {
    next(e);
  }
}
