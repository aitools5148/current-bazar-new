import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { auth } from "../middleware/auth.middleware";
const router = Router();
router.get("/:productId", async (req: Request, res: Response) => {
  const productId = Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId;
  const reviews = await prisma.review.findMany({ where: { productId }, include: { user: { select: { name: true } } } });
  res.json({ reviews });
});
router.post("/", auth, async (req: any, res: Response) => {
  const { productId, rating, title, comment } = req.body;
  const review = await prisma.review.create({ data: { userId: req.user.id, productId, rating, title, comment } });
  res.status(201).json({ review });
});
export default router;
