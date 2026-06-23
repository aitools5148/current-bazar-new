import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { auth, sellerOnly } from "../middleware/auth.middleware";
const router = Router();

// Working Unsplash images array
const workingImages = [
  "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1612136267647-2d2a4b8d4767?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1542272604-787c62d465d1?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1617019114583-affb34d1b3cd?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1602033473980-2b64b719a08d?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1584622750435-1b9f476b61fa?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1584792535866-d8a0c99e2a72?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1595521624200-d8d0dc40b0a4?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1610873912615-e71ba4e8c9c1?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1556228541-8f18bd0f72b7?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1556229016-3ce58f14e1b7?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1556228720-195f2f64e9e1?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1625948515291-69613efd103f?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80",
];

function fixImages(item: any, idx: number = 0) {
  if (item.images && Array.isArray(item.images)) {
    item.images = item.images.map((img: any, imageIdx: number) => ({
      ...img,
      url: workingImages[(idx + imageIdx) % workingImages.length],
    }));
  }
  return item;
}

router.get("/", async (req: Request, res: Response) => {
  try {
    const search = Array.isArray(req.query.search) ? req.query.search[0] : (req.query.search as string) || (Array.isArray(req.query.q) ? req.query.q[0] : req.query.q as string) || "";
    const category = Array.isArray(req.query.category) ? req.query.category[0] : (req.query.category as string);
    const where: any = { status: "ACTIVE" };
    if (search) where.name = { contains: search, mode: "insensitive" };
    if (category) where.category = { slug: category };
    const products = await prisma.product.findMany({ where, include: { category: true, seller: { select: { storeName: true, slug: true } }, images: true } });
    const itemsWithImages = products.map((p, idx) => fixImages(p, idx));
    res.json({ items: itemsWithImages });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true, seller: { select: { storeName: true, slug: true } }, images: true },
    });
    if (!product) return res.status(404).json({ message: "Not found" });
    res.json({ product: fixImages(product, 0) });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id/reviews", async (req: Request, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const reviews = await prisma.review.findMany({ where: { productId: id }, include: { user: { select: { name: true } } } });
    res.json({ reviews });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/:id/reviews", auth, async (req: any, res: Response) => {
  try {
    const { rating, title, comment } = req.body;
    const review = await prisma.review.create({ data: { userId: req.user.id, productId: req.params.id, rating, title, comment } });
    res.status(201).json({ review });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

async function resolveCategoryId(categoryId?: string, category?: string) {
  if (categoryId) return categoryId;
  if (!category) return null;
  const match = await prisma.category.findUnique({ where: { slug: String(category) } });
  return match?.id ?? null;
}

router.post("/", auth, sellerOnly, async (req: any, res: Response) => {
  try {
    const { name, price, stock, description, categoryId, category, mrp, status, image } = req.body;
    const slug = String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60);
    const resolvedCategoryId = await resolveCategoryId(categoryId, category);
    if (!resolvedCategoryId) return res.status(400).json({ message: "Category is required" });

    const parsedPrice = Number(price);
    const parsedStock = Number.isFinite(Number(stock)) ? Number(stock) : 1;
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) return res.status(400).json({ message: "Price must be a positive number" });

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        price: parsedPrice,
        stock: parsedStock,
        description,
        mrp: mrp ? +mrp : undefined,
        status: status || "ACTIVE",
        seller: { connect: { id: req.user.id } },
        category: { connect: { id: resolvedCategoryId } },
        images: image
          ? {
              create: [{ url: String(image), altText: name, sortOrder: 0 }],
            }
          : undefined,
      },
    });
    res.status(201).json({ product });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/:id", auth, sellerOnly, async (req: any, res: Response) => {
  try {
    await prisma.product.deleteMany({ where: { id: req.params.id, sellerId: req.user.id } });
    res.json({ message: "Deleted" });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
