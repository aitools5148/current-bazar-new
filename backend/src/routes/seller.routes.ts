import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { auth, sellerOnly } from "../middleware/auth.middleware";
const router = Router(); 
router.use(auth, sellerOnly);

router.get("/", async (req: any, res: Response) => {
  const seller = await prisma.sellerProfile.findUnique({ where: { userId: req.user.id } });
  const sellerId = seller?.id || "";
  const [productCount, activeProductCount, orderCount, revenue] = await Promise.all([
    prisma.product.count({ where: { sellerId } }),
    prisma.product.count({ where: { sellerId, status: "ACTIVE" } }),
    prisma.orderItem.count({ where: { product: { sellerId } } }),
    prisma.orderItem.aggregate({ _sum: { total: true }, where: { product: { sellerId } } }),
  ]);
  res.json({ stats: { productCount, activeProductCount, orderCount, revenue: Number(revenue._sum.total || 0) } });
});

router.get("/products", async (req: any, res: Response) => {
  const seller = await prisma.sellerProfile.findUnique({ where: { userId: req.user.id } });
  const sellerId = seller?.id || "";
  const products = await prisma.product.findMany({ where: { sellerId }, include: { category: true, images: true } });
  res.json({ products });
});

async function resolveSellerCategoryId(categoryId?: string, category?: string) {
  if (categoryId) return categoryId;
  if (!category) return null;
  const match = await prisma.category.findUnique({ where: { slug: String(category) } });
  return match?.id ?? null;
}

router.post("/products", async (req: any, res: Response) => {
  const { name, categoryId, category, description, price, mrp, stock, status, images, image } = req.body;
  const slug = String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60);
  const seller = await prisma.sellerProfile.findUnique({ where: { userId: req.user.id } });
  const resolvedCategoryId = await resolveSellerCategoryId(categoryId, category);
  if (!resolvedCategoryId) return res.status(400).json({ message: "Category is required" });
  let sellerId = seller?.id;
  // If the user does not yet have a SellerProfile, create one automatically
  if (!sellerId) {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    const storeName = (req.body.storeName as string) || `${user?.name || "Seller"} Store`;
    let baseSlug = String(storeName || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 50);
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.sellerProfile.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }
    const newSeller = await prisma.sellerProfile.create({ data: { userId: req.user.id, storeName, slug, status: "APPROVED" } });
    sellerId = newSeller.id;
  }
  if (!sellerId) return res.status(400).json({ message: "Seller profile not found" });

  const productImages = Array.isArray(images)
    ? images.map((image: any) => ({ url: image.url, altText: image.altText, sortOrder: image.sortOrder || 0 }))
    : image
      ? [{ url: String(image), altText: name, sortOrder: 0 }]
      : [];

  const product = await prisma.product.create({
    data: {
      name,
      slug,
      description,
      price: Number(price),
      mrp: mrp ? Number(mrp) : undefined,
      stock: Number.isFinite(Number(stock)) ? Number(stock) : 1,
      status: status || "ACTIVE",
      seller: { connect: { id: sellerId } },
      category: { connect: { id: resolvedCategoryId } },
      images: {
        create: productImages,
      },
    },
  });
  res.status(201).json({ product });
});

router.delete("/products/:id", async (req: any, res: Response) => {
  const seller = await prisma.sellerProfile.findUnique({ where: { userId: req.user.id } });
  const sellerId = seller?.id || "";
  const product = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!product || product.sellerId !== sellerId) return res.status(403).json({ message: "Not authorized" });
  await prisma.product.update({ where: { id: req.params.id }, data: { status: "ARCHIVED" } });
  res.json({ message: "Archived" });
});

router.get("/orders", async (req: any, res: Response) => {
  const seller = await prisma.sellerProfile.findUnique({ where: { userId: req.user.id } });
  const sellerId = seller?.id || "";
  const orders = await prisma.orderItem.findMany({ where: { product: { sellerId } }, include: { product: true, order: true } });
  res.json({ orders });
});

router.patch("/orders/:orderId/status", async (req: any, res: Response) => {
  const seller = await prisma.sellerProfile.findUnique({ where: { userId: req.user.id } });
  const sellerId = seller?.id || "";
  const orderItem = await prisma.orderItem.findUnique({ where: { id: req.params.orderId }, include: { product: true } });
  if (!orderItem || orderItem.product.sellerId !== sellerId) return res.status(403).json({ message: "Not authorized" });
  const updated = await prisma.orderItem.update({ where: { id: req.params.orderId }, data: { status: req.body.status } });
  res.json({ orderItem: updated });
});

export default router;
