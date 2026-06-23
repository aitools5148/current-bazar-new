import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { auth } from "../middleware/auth.middleware";
const router = Router();
router.use(auth);
async function loadCart(userId: string) {
  const items = await prisma.cartItem.findMany({ where: { userId }, include: { product: { include: { images: true } } } });
  const subtotal = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  return { items, summary: { subtotal } };
}
router.get("/", async (req: any, res: Response) => {
  try {
    const cart = await loadCart(req.user.id);
    res.json(cart);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});
router.post("/", async (req: any, res: Response) => {
  try {
    const { productId, quantity } = req.body;
    const exist = await prisma.cartItem.findFirst({ where: { userId: req.user.id, productId } });
    if (exist) {
      const updated = await prisma.cartItem.update({ where: { id: exist.id }, data: { quantity: exist.quantity + (quantity || 1) } });
      return res.json({ item: updated });
    }
    const item = await prisma.cartItem.create({ data: { userId: req.user.id, productId, quantity: quantity || 1 } });
    res.status(201).json({ item });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});
router.post("/items", async (req: any, res: Response) => {
  try {
    const { productId, quantity } = req.body;
    const exist = await prisma.cartItem.findFirst({ where: { userId: req.user.id, productId } });
    if (exist) {
      const updated = await prisma.cartItem.update({ where: { id: exist.id }, data: { quantity: exist.quantity + (quantity || 1) } });
      return res.json({ item: updated });
    }
    const item = await prisma.cartItem.create({ data: { userId: req.user.id, productId, quantity: quantity || 1 } });
    res.status(201).json({ item });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});
router.patch("/items/:id", async (req: any, res: Response) => {
  try {
    await prisma.cartItem.updateMany({ where: { id: req.params.id, userId: req.user.id }, data: { quantity: req.body.quantity } });
    res.json({ message: "Updated" });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});
router.delete("/items/:id", async (req: any, res: Response) => {
  try {
    await prisma.cartItem.deleteMany({ where: { id: req.params.id, userId: req.user.id } });
    res.json({ message: "Removed" });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});
router.put("/:id", async (req: any, res: Response) => {
  try {
    await prisma.cartItem.updateMany({ where: { id: req.params.id, userId: req.user.id }, data: { quantity: req.body.quantity } });
    res.json({ message: "Updated" });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});
router.delete("/:id", async (req: any, res: Response) => {
  try {
    await prisma.cartItem.deleteMany({ where: { id: req.params.id, userId: req.user.id } });
    res.json({ message: "Removed" });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});
export default router;
