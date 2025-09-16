import { NextFunction, Request, Response } from "express";
import {
  createAvatar,
  listMyAvatars,
  updateAvatarTraits,
  equipItem,
  unequipItem,
} from "../services/service.avatar.js";

export async function createAvatarCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const av = await createAvatar(
      req.user!.sub,
      req.body.heroName,
      req.body.traits ?? {}
    );
    res.status(201).json({ ok: true, avatar: av });
  } catch (e) {
    next(e);
  }
}

export async function listMyAvatarsCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const list = await listMyAvatars(req.user!.sub);
    res.json({ ok: true, avatars: list });
  } catch (e) {
    next(e);
  }
}

export async function updateTraitsCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const av = await updateAvatarTraits(
      req.user!.sub,
      req.params.avatarId,
      req.body.traits
    );
    res.json({ ok: true, avatar: av });
  } catch (e) {
    next(e);
  }
}

export async function equipItemCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const av = await equipItem(
      req.user!.sub,
      req.body.avatarId,
      req.body.itemId
    );
    res.json({ ok: true, avatar: av });
  } catch (e) {
    next(e);
  }
}

export async function unequipItemCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const av = await unequipItem(
      req.user!.sub,
      req.body.avatarId,
      req.body.itemId
    );
    res.json({ ok: true, avatar: av });
  } catch (e) {
    next(e);
  }
}
