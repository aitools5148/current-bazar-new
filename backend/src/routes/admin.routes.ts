import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { auth, adminOnly } from "../middleware/auth.middleware";
const router = Router(); router.use(auth, adminOnly);
router.get("/analytics", async (req: any, res: Response) => {
  const [users, sellers, products, activeProducts, orders, revenue] = await Promise.all([
    prisma.user.count(),
    prisma.sellerProfile.count(),
    prisma.product.count(),
    prisma.product.count({ where: { status: "ACTIVE" } }),
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { total: true } }),
  ]);
  res.json({ analytics: { users, sellers, products, activeProducts, orders, revenue: Number(revenue._sum.total || 0) } });
});

router.get("/stats", async (_req, res: Response) => {
  const last7Days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    return date;
  });

  const results = await Promise.all(
    last7Days.map(async (day) => {
      const start = new Date(day);
      const end = new Date(day);
      end.setDate(end.getDate() + 1);

      const sales = await prisma.order.aggregate({
        _sum: { total: true },
        where: {
          createdAt: { gte: start, lt: end },
          status: { notIn: ["CANCELLED", "RETURNED"] },
        },
      });

      return {
        date: day.toISOString().slice(0, 10),
        sales: Number(sales._sum.total || 0),
      };
    })
  );

  res.json({ stats: results });
});
router.get("/users", async (req: any, res: Response) => {
  const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, createdAt: true } });
  res.json({ users });
});
router.get("/products", async (req: any, res: Response) => {
  const products = await prisma.product.findMany({ include: { category: true, seller: { select: { storeName: true } }, images: true } });
  res.json({ products });
});
router.get("/orders", async (req: any, res: Response) => {
  const orders = await prisma.order.findMany({ include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } });
  res.json({ orders });
});
router.patch("/orders/:id/status", async (req: any, res: Response) => {
  const order = await prisma.order.update({ where: { id: req.params.id }, data: { status: req.body.status } });
  res.json({ order });
});
export default router;
