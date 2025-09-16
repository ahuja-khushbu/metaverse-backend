import etag from "etag";
import { Request, Response, NextFunction } from "express";

export function withETag(req: Request, res: Response, next: NextFunction) {
  const send = res.send.bind(res);
  res.send = (body?: any): Response => {
    if (body && typeof body === "object") {
      const tag = etag(JSON.stringify(body));
      res.setHeader("ETag", tag);
      const inm = req.headers["if-none-match"];
      if (inm && inm === tag) return res.status(304).end();
    }
    return send(body);
  };
  next();
}
