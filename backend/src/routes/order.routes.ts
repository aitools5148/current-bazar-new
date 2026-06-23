import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { auth, sellerOnly } from "../middleware/auth.middleware";
import { io } from "../server";
const router = Router(); router.use(auth);
router.post("/", async (req: any, res: Response) => {
  try {
    const cart = await prisma.cartItem.findMany({ where: { userId: req.user.id }, include: { product: true } });
    if (cart.length === 0) return res.status(400).json({ message: "Cart empty" });
    const subtotal = cart.reduce((s, i) => s + Number(i.product.price) * i.quantity, 0);
    const order = await prisma.order.create({
      data: {
        orderNumber: `ORD-${Date.now()}`,
        userId: req.user.id,
        subtotal,
        total: subtotal,
        status: "PENDING",
        paymentStatus: "PENDING",
        items: {
          create: cart.map((item) => ({
            productId: item.productId,
            sellerId: item.product.sellerId,
            name: item.product.name,
            quantity: item.quantity,
            price: item.product.price,
            total: Number(item.product.price) * item.quantity,
          })),
        },
      },
    });
    await prisma.cartItem.deleteMany({ where: { userId: req.user.id } });
    io.emit("newOrder", { orderId: order.id });
    res.status(201).json({ order });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});
router.get("/", async (req: any, res: Response) => {
  const orders = await prisma.order.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: "desc" } });
  res.json({ orders });
});
router.patch("/:id/status", sellerOnly, async (req: any, res: Response) => {
  const order = await prisma.order.update({ where: { id: req.params.id }, data: { status: req.body.status } });
  io.to(`user:${order.userId}`).emit("order:updated", {
    orderId: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
  });
  res.json({ order });
});
export default router;
