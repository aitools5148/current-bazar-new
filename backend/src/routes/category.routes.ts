import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma";
const router = Router();
router.get("/", async (req: Request, res: Response) => {
  const categories = await prisma.category.findMany();
  res.json({ categories });
});
export default router;
