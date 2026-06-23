import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email: string; role: string; };
    }
  }
}

export const auth = (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });
  try {
    const d = jwt.verify(token, process.env.JWT_SECRET || "secret") as any;
    const role = typeof d.role === "string" ? d.role.toUpperCase() : undefined;
    req.user = { id: d.id, email: d.email, role };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
};

export const adminOnly = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== "ADMIN") return res.status(403).json({ message: "Admin only" });
  next();
};

export const sellerOnly = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== "SELLER" && req.user?.role !== "ADMIN") return res.status(403).json({ message: "Seller only" });
  next();
};