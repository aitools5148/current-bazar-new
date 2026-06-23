import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { auth } from "../middleware/auth.middleware";
const router = Router(); router.use(auth);
router.get("/", async (req: any, res: Response) => {
  const items = await prisma.wishlistItem.findMany({ where: { userId: req.user.id }, include: { product: { include: { images: true } } } });
  res.json({ items });
});
router.post("/", async (req: any, res: Response) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: "Product ID is required" });
    const exist = await prisma.wishlistItem.findFirst({ where: { userId: req.user.id, productId } });
    if (exist) return res.json({ item: exist });
    const item = await prisma.wishlistItem.create({ data: { userId: req.user.id, productId } });
    res.status(201).json({ item });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});
router.post("/items", async (req: any, res: Response) => {
  const { productId } = req.body;
  const exist = await prisma.wishlistItem.findFirst({ where: { userId: req.user.id, productId } });
  if (exist) return res.json({ item: exist });
  const item = await prisma.wishlistItem.create({ data: { userId: req.user.id, productId } });
  res.status(201).json({ item });
});
router.delete("/:id", async (req: any, res: Response) => {
  await prisma.wishlistItem.deleteMany({ where: { id: req.params.id, userId: req.user.id } });
  res.json({ message: "Removed" });
});
export default router;
