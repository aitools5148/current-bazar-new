import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { ProductStatus, Role, SellerStatus } from "../src/generated/prisma/enums";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the database");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

// Working image URLs from reliable sources
const images = {
  tshirt: "https://via.placeholder.com/400x400/FF6B6B/FFFFFF?text=T-Shirt",
  saree: "https://via.placeholder.com/400x400/4ECDC4/FFFFFF?text=Saree",
  jeans: "https://via.placeholder.com/400x400/45B7D1/FFFFFF?text=Jeans",
  kurti: "https://via.placeholder.com/400x400/F7B731/FFFFFF?text=Kurti",
  formal: "https://via.placeholder.com/400x400/5F27CD/FFFFFF?text=Formal+Shirt",
  shoes: "https://via.placeholder.com/400x400/FF9FF3/FFFFFF?text=Shoes",
  headphones: "https://via.placeholder.com/400x400/54A0FF/FFFFFF?text=Headphones",
  charger: "https://via.placeholder.com/400x400/48DBFB/FFFFFF?text=Charger",
  powerbank: "https://via.placeholder.com/400x400/1DD1A1/FFFFFF?text=Power+Bank",
  monitor: "https://via.placeholder.com/400x400/FF6348/FFFFFF?text=Monitor",
  keyboard: "https://via.placeholder.com/400x400/A29BFE/FFFFFF?text=Keyboard",
  mouse: "https://via.placeholder.com/400x400/FD79A8/FFFFFF?text=Mouse",
  bedsheet: "https://via.placeholder.com/400x400/00B894/FFFFFF?text=Bed+Sheet",
  pillow: "https://via.placeholder.com/400x400/FDCB6E/FFFFFF?text=Pillow",
  cookware: "https://via.placeholder.com/400x400/6C5CE7/FFFFFF?text=Cookware",
  dishes: "https://via.placeholder.com/400x400/74B9FF/FFFFFF?text=Dinner+Set",
  rice: "https://via.placeholder.com/400x400/DFE6E9/FFFFFF?text=Rice",
  dal: "https://via.placeholder.com/400x400/E17055/FFFFFF?text=Dal",
  oil: "https://via.placeholder.com/400x400/00CEC9/FFFFFF?text=Oil",
  almonds: "https://via.placeholder.com/400x400/FFBE76/FFFFFF?text=Almonds",
  tea: "https://via.placeholder.com/400x400/A4DE6C/FFFFFF?text=Tea",
  facewash: "https://via.placeholder.com/400x400/FF7675/FFFFFF?text=Face+Wash",
  moisturizer: "https://via.placeholder.com/400x400/FFC0CB/FFFFFF?text=Moisturizer",
  lipstick: "https://via.placeholder.com/400x400/F06595/FFFFFF?text=Lipstick",
  yoga: "https://via.placeholder.com/400x400/A78BFA/FFFFFF?text=Yoga+Mat",
  dumbbells: "https://via.placeholder.com/400x400/3B82F6/FFFFFF?text=Dumbbells",
  book: "https://via.placeholder.com/400x400/8B7355/FFFFFF?text=Book",
  toys: "https://via.placeholder.com/400x400/EC4899/FFFFFF?text=Toys",
  phone: "https://via.placeholder.com/400x400/0EA5E9/FFFFFF?text=Phone",
  smartwatch: "https://via.placeholder.com/400x400/06B6D4/FFFFFF?text=Smart+Watch",
  furniture: "https://via.placeholder.com/400x400/92400E/FFFFFF?text=Furniture",
  car: "https://via.placeholder.com/400x400/DC2626/FFFFFF?text=Car+Accessory",
};

async function main() {
  const passwordHash = await bcrypt.hash("Password@123", 12);
  const customAdminHash = await bcrypt.hash("Apple@5148", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@currentbazar.local" },
    update: {},
    create: {
      name: "Current Bazar Admin",
      email: "admin@currentbazar.local",
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const customAdmin = await prisma.user.upsert({
    where: { email: "rihaan5148@gmail.com" },
    update: {},
    create: {
      name: "Rihaan Admin",
      email: "rihaan5148@gmail.com",
      passwordHash: customAdminHash,
      role: Role.ADMIN,
    },
  });

  const sellerUser = await prisma.user.upsert({
    where: { email: "seller@currentbazar.local" },
    update: {},
    create: {
      name: "Demo Seller",
      email: "seller@currentbazar.local",
      passwordHash,
      role: Role.SELLER,
    },
  });

  const seller = await prisma.sellerProfile.upsert({
    where: { userId: sellerUser.id },
    update: { status: SellerStatus.APPROVED },
    create: {
      userId: sellerUser.id,
      storeName: "Current Bazar Essentials",
      slug: "current-bazar-essentials",
      description: "Everyday marketplace essentials",
      status: SellerStatus.APPROVED,
    },
  });

  await prisma.user.upsert({
    where: { email: "buyer@currentbazar.local" },
    update: {},
    create: {
      name: "Demo Buyer",
      email: "buyer@currentbazar.local",
      passwordHash,
      role: Role.BUYER,
    },
  });

  const categories = [
    { name: "Fashion", slug: "fashion" },
    { name: "Electronics", slug: "electronics" },
    { name: "Home & Kitchen", slug: "home-kitchen" },
    { name: "Grocery", slug: "grocery" },
    { name: "Beauty", slug: "beauty" },
    { name: "Sports", slug: "sports" },
    { name: "Toys & Games", slug: "toys-games" },
    { name: "Books", slug: "books" },
    { name: "Mobile & Accessories", slug: "mobile-accessories" },
    { name: "Furniture", slug: "furniture" },
    { name: "Automotive", slug: "automotive" },
    { name: "Shoes", slug: "shoes" },
  ];

  const createdCategories = await Promise.all(
    categories.map((category) =>
      prisma.category.upsert({
        where: { slug: category.slug },
        update: {},
        create: category,
      }),
    ),
  );

  const categoryMap: any = {};
  createdCategories.forEach((cat) => {
    categoryMap[cat.slug] = cat.id;
  });

  // Simplified product list with working images
  const products = [
    // FASHION
    { categoryId: categoryMap["fashion"], name: "Men's Casual T-Shirt", slug: "mens-tshirt-casual", description: "Comfortable cotton t-shirt", price: "299", mrp: "599", stock: 250, image: images.tshirt },
    { categoryId: categoryMap["fashion"], name: "Women's Cotton Saree", slug: "womens-saree", description: "Traditional cotton saree", price: "599", mrp: "1299", stock: 180, image: images.saree },
    { categoryId: categoryMap["fashion"], name: "Men's Jeans Blue", slug: "mens-jeans", description: "Slim fit denim jeans", price: "799", mrp: "1599", stock: 200, image: images.jeans },
    { categoryId: categoryMap["fashion"], name: "Women's Kurti", slug: "womens-kurti", description: "Printed cotton kurti", price: "399", mrp: "899", stock: 300, image: images.kurti },
    { categoryId: categoryMap["fashion"], name: "Men's Formal Shirt", slug: "mens-formal", description: "White formal shirt", price: "699", mrp: "1399", stock: 220, image: images.formal },
    { categoryId: categoryMap["fashion"], name: "Women's Leggings", slug: "womens-leggings", description: "Comfortable leggings", price: "299", mrp: "599", stock: 350, image: images.formal },
    { categoryId: categoryMap["fashion"], name: "Men's Shorts", slug: "mens-shorts", description: "Cotton shorts", price: "399", mrp: "799", stock: 280, image: images.tshirt },
    { categoryId: categoryMap["fashion"], name: "Women's Dupatta", slug: "womens-dupatta", description: "Ethnic dupatta", price: "299", mrp: "699", stock: 400, image: images.saree },
    { categoryId: categoryMap["fashion"], name: "Men's Polo Shirt", slug: "mens-polo", description: "Polo shirt", price: "499", mrp: "999", stock: 200, image: images.formal },
    { categoryId: categoryMap["fashion"], name: "Women's Chiffon Saree", slug: "womens-chiffon", description: "Elegant saree", price: "899", mrp: "1799", stock: 120, image: images.saree },
    { categoryId: categoryMap["fashion"], name: "Unisex Hoodie", slug: "unisex-hoodie", description: "Warm hoodie", price: "599", mrp: "1199", stock: 180, image: images.tshirt },
    { categoryId: categoryMap["fashion"], name: "Women's Pencil Skirt", slug: "womens-skirt", description: "Office skirt", price: "499", mrp: "999", stock: 150, image: images.kurti },
    { categoryId: categoryMap["fashion"], name: "Men's Waistcoat", slug: "mens-waistcoat", description: "Formal waistcoat", price: "799", mrp: "1599", stock: 100, image: images.formal },
    { categoryId: categoryMap["fashion"], name: "Women's Crop Top", slug: "womens-crop", description: "Crop top", price: "299", mrp: "599", stock: 350, image: images.tshirt },
    { categoryId: categoryMap["fashion"], name: "Men's Cargo Pants", slug: "mens-cargo", description: "Cargo pants", price: "599", mrp: "1199", stock: 200, image: images.jeans },

    // SHOES
    { categoryId: categoryMap["shoes"], name: "Men's Running Shoes", slug: "mens-running", description: "Running shoes", price: "1299", mrp: "2999", stock: 200, image: images.shoes },
    { categoryId: categoryMap["shoes"], name: "Women's Sports Shoes", slug: "womens-sports", description: "Sports shoes", price: "1199", mrp: "2499", stock: 220, image: images.shoes },
    { categoryId: categoryMap["shoes"], name: "Men's Formal Shoes", slug: "mens-formal-shoes", description: "Formal leather shoes", price: "1599", mrp: "3299", stock: 150, image: images.shoes },
    { categoryId: categoryMap["shoes"], name: "Women's Heels", slug: "womens-heels", description: "Stylish heels", price: "699", mrp: "1599", stock: 180, image: images.shoes },
    { categoryId: categoryMap["shoes"], name: "Casual Shoes", slug: "casual-shoes", description: "Casual shoes", price: "799", mrp: "1699", stock: 300, image: images.shoes },
    { categoryId: categoryMap["shoes"], name: "Men's Sandals", slug: "mens-sandals", description: "Sandals", price: "399", mrp: "899", stock: 400, image: images.shoes },
    { categoryId: categoryMap["shoes"], name: "Women's Flip Flops", slug: "womens-flipflops", description: "Flip flops", price: "299", mrp: "699", stock: 500, image: images.shoes },
    { categoryId: categoryMap["shoes"], name: "Kids School Shoes", slug: "kids-shoes", description: "School shoes", price: "599", mrp: "1299", stock: 250, image: images.shoes },
    { categoryId: categoryMap["shoes"], name: "Men's Loafers", slug: "mens-loafers", description: "Loafers", price: "1299", mrp: "2599", stock: 180, image: images.shoes },
    { categoryId: categoryMap["shoes"], name: "Women's Boots", slug: "womens-boots", description: "Boots", price: "1399", mrp: "2899", stock: 150, image: images.shoes },

    // ELECTRONICS
    { categoryId: categoryMap["electronics"], name: "Smart Watch", slug: "smartwatch", description: "Fitness tracker", price: "2499", mrp: "4999", stock: 150, image: images.smartwatch },
    { categoryId: categoryMap["electronics"], name: "Wireless Earbuds", slug: "wireless-earbuds", description: "TWS earbuds", price: "1999", mrp: "3999", stock: 300, image: images.headphones },
    { categoryId: categoryMap["electronics"], name: "Bluetooth Speaker", slug: "bluetooth-speaker", description: "Portable speaker", price: "1299", mrp: "2999", stock: 200, image: images.headphones },
    { categoryId: categoryMap["electronics"], name: "Webcam HD", slug: "webcam", description: "HD webcam", price: "1599", mrp: "3299", stock: 180, image: images.monitor },
    { categoryId: categoryMap["electronics"], name: "USB Cable", slug: "usb-cable", description: "Type-C cable", price: "199", mrp: "499", stock: 1000, image: images.charger },
    { categoryId: categoryMap["electronics"], name: "Phone Charger 65W", slug: "charger-65w", description: "Fast charger", price: "599", mrp: "1299", stock: 500, image: images.charger },
    { categoryId: categoryMap["electronics"], name: "Power Bank 20000mAh", slug: "powerbank", description: "Power bank", price: "999", mrp: "2499", stock: 400, image: images.powerbank },
    { categoryId: categoryMap["electronics"], name: "Laptop Stand", slug: "laptop-stand", description: "Adjustable stand", price: "499", mrp: "999", stock: 300, image: images.monitor },
    { categoryId: categoryMap["electronics"], name: "Wireless Keyboard", slug: "keyboard", description: "Keyboard", price: "799", mrp: "1599", stock: 250, image: images.keyboard },
    { categoryId: categoryMap["electronics"], name: "Wireless Mouse", slug: "mouse", description: "Mouse", price: "499", mrp: "999", stock: 400, image: images.mouse },
    { categoryId: categoryMap["electronics"], name: "HDMI Cable", slug: "hdmi-cable", description: "4K HDMI", price: "299", mrp: "699", stock: 600, image: images.charger },
    { categoryId: categoryMap["electronics"], name: "Screen Protector", slug: "screen-protector", description: "Glass protector", price: "199", mrp: "499", stock: 800, image: images.phone },
    { categoryId: categoryMap["electronics"], name: "Phone Case", slug: "phone-case", description: "Silicone case", price: "299", mrp: "699", stock: 700, image: images.phone },
    { categoryId: categoryMap["electronics"], name: "LED Monitor 24", slug: "monitor-24", description: "FHD monitor", price: "7999", mrp: "14999", stock: 100, image: images.monitor },
    { categoryId: categoryMap["electronics"], name: "USB Hub", slug: "usb-hub", description: "4-port hub", price: "399", mrp: "899", stock: 400, image: images.keyboard },
    { categoryId: categoryMap["electronics"], name: "Headphones Wired", slug: "headphones-wired", description: "Wired headphones", price: "899", mrp: "1999", stock: 350, image: images.headphones },
    { categoryId: categoryMap["electronics"], name: "External Hard Drive", slug: "hdd", description: "1TB storage", price: "3499", mrp: "5999", stock: 200, image: images.monitor },
    { categoryId: categoryMap["electronics"], name: "USB Pen Drive", slug: "pen-drive", description: "32GB drive", price: "399", mrp: "899", stock: 600, image: images.charger },
    { categoryId: categoryMap["electronics"], name: "WiFi Router", slug: "router", description: "WiFi 6", price: "3999", mrp: "7999", stock: 150, image: images.monitor },
    { categoryId: categoryMap["electronics"], name: "Security Camera", slug: "camera", description: "WiFi camera", price: "2999", mrp: "5999", stock: 180, image: images.monitor },

    // MOBILE ACCESSORIES
    { categoryId: categoryMap["mobile-accessories"], name: "Phone Car Mount", slug: "car-mount", description: "Dashboard mount", price: "399", mrp: "899", stock: 300, image: images.phone },
    { categoryId: categoryMap["mobile-accessories"], name: "Selfie Stick", slug: "selfie-stick", description: "Selfie stick", price: "499", mrp: "999", stock: 350, image: images.phone },
    { categoryId: categoryMap["mobile-accessories"], name: "Phone Ring Holder", slug: "ring-holder", description: "Ring holder", price: "199", mrp: "499", stock: 600, image: images.phone },
    { categoryId: categoryMap["mobile-accessories"], name: "Screen Protector Anti-blue", slug: "protector-antiblue", description: "Anti-blue light", price: "299", mrp: "699", stock: 500, image: images.phone },
    { categoryId: categoryMap["mobile-accessories"], name: "Lens Protector", slug: "lens-protector", description: "Camera lens", price: "199", mrp: "499", stock: 700, image: images.phone },
    { categoryId: categoryMap["mobile-accessories"], name: "Phone Holder Stand", slug: "phone-holder", description: "Desktop holder", price: "299", mrp: "699", stock: 400, image: images.phone },
    { categoryId: categoryMap["mobile-accessories"], name: "Charging Cable Pack", slug: "cable-pack", description: "2 cables", price: "399", mrp: "899", stock: 500, image: images.charger },
    { categoryId: categoryMap["mobile-accessories"], name: "Dust Plug", slug: "dust-plug", description: "Dust plugs", price: "99", mrp: "299", stock: 1000, image: images.phone },
    { categoryId: categoryMap["mobile-accessories"], name: "Phone Cleaner", slug: "phone-cleaner", description: "Cleaning kit", price: "199", mrp: "499", stock: 400, image: images.phone },
    { categoryId: categoryMap["mobile-accessories"], name: "Phone Armband", slug: "armband", description: "Fitness armband", price: "299", mrp: "699", stock: 300, image: images.phone },
    { categoryId: categoryMap["mobile-accessories"], name: "Thumb Grip", slug: "thumb-grip", description: "Pop-out grip", price: "149", mrp: "399", stock: 800, image: images.phone },
    { categoryId: categoryMap["mobile-accessories"], name: "Waterproof Case", slug: "waterproof-case", description: "Waterproof case", price: "499", mrp: "999", stock: 250, image: images.phone },

    // HOME & KITCHEN
    { categoryId: categoryMap["home-kitchen"], name: "Cookware Set", slug: "cookware", description: "Non-stick set", price: "1299", mrp: "2999", stock: 150, image: images.cookware },
    { categoryId: categoryMap["home-kitchen"], name: "Dinner Set", slug: "dinner-set", description: "32-piece set", price: "1999", mrp: "3999", stock: 100, image: images.dishes },
    { categoryId: categoryMap["home-kitchen"], name: "Bed Sheet", slug: "bed-sheet", description: "Cotton sheet", price: "599", mrp: "1299", stock: 200, image: images.bedsheet },
    { categoryId: categoryMap["home-kitchen"], name: "Pillow", slug: "pillow", description: "Comfort pillow", price: "599", mrp: "1299", stock: 180, image: images.pillow },
    { categoryId: categoryMap["home-kitchen"], name: "Kitchen Knife Set", slug: "knife-set", description: "6-piece set", price: "999", mrp: "1999", stock: 120, image: images.cookware },
    { categoryId: categoryMap["home-kitchen"], name: "Storage Container", slug: "storage-container", description: "5-piece set", price: "399", mrp: "899", stock: 300, image: images.dishes },
    { categoryId: categoryMap["home-kitchen"], name: "Glass Bowls", slug: "glass-bowls", description: "3-piece set", price: "499", mrp: "999", stock: 250, image: images.dishes },
    { categoryId: categoryMap["home-kitchen"], name: "Spice Rack", slug: "spice-rack", description: "Organizer", price: "699", mrp: "1399", stock: 180, image: images.cookware },
    { categoryId: categoryMap["home-kitchen"], name: "Towel Set", slug: "towel-set", description: "4 towels", price: "799", mrp: "1599", stock: 200, image: images.bedsheet },
    { categoryId: categoryMap["home-kitchen"], name: "Door Mat", slug: "door-mat", description: "Non-slip mat", price: "299", mrp: "699", stock: 400, image: images.bedsheet },
    { categoryId: categoryMap["home-kitchen"], name: "Laundry Basket", slug: "laundry-basket", description: "Fabric basket", price: "399", mrp: "899", stock: 350, image: images.bedsheet },
    { categoryId: categoryMap["home-kitchen"], name: "Wall Clock", slug: "wall-clock", description: "Modern clock", price: "499", mrp: "1099", stock: 300, image: images.bedsheet },
    { categoryId: categoryMap["home-kitchen"], name: "Mirror", slug: "mirror", description: "Wall mirror", price: "599", mrp: "1199", stock: 200, image: images.bedsheet },
    { categoryId: categoryMap["home-kitchen"], name: "Curtain Rod", slug: "curtain-rod", description: "Adjustable rod", price: "799", mrp: "1599", stock: 150, image: images.bedsheet },
    { categoryId: categoryMap["home-kitchen"], name: "Trash Can", slug: "trash-can", description: "Steel can", price: "699", mrp: "1399", stock: 180, image: images.cookware },

    // GROCERY
    { categoryId: categoryMap["grocery"], name: "Basmati Rice", slug: "basmati-rice", description: "5kg pack", price: "499", mrp: "699", stock: 300, image: images.rice },
    { categoryId: categoryMap["grocery"], name: "Moong Dal", slug: "moong-dal", description: "1kg dal", price: "249", mrp: "399", stock: 400, image: images.dal },
    { categoryId: categoryMap["grocery"], name: "Olive Oil", slug: "olive-oil", description: "500ml oil", price: "599", mrp: "999", stock: 200, image: images.oil },
    { categoryId: categoryMap["grocery"], name: "Almonds", slug: "almonds", description: "500g", price: "349", mrp: "599", stock: 250, image: images.almonds },
    { categoryId: categoryMap["grocery"], name: "Cashews", slug: "cashews", description: "500g", price: "399", mrp: "699", stock: 220, image: images.almonds },
    { categoryId: categoryMap["grocery"], name: "Green Tea", slug: "green-tea", description: "50g", price: "199", mrp: "399", stock: 500, image: images.tea },
    { categoryId: categoryMap["grocery"], name: "Black Tea", slug: "black-tea", description: "50g", price: "199", mrp: "399", stock: 400, image: images.tea },
    { categoryId: categoryMap["grocery"], name: "Honey", slug: "honey", description: "1kg", price: "399", mrp: "699", stock: 300, image: images.oil },
    { categoryId: categoryMap["grocery"], name: "Dry Fruits Mix", slug: "dry-fruits", description: "500g", price: "499", mrp: "899", stock: 250, image: images.almonds },
    { categoryId: categoryMap["grocery"], name: "Jaggery", slug: "jaggery", description: "1kg", price: "199", mrp: "399", stock: 350, image: images.dal },
    { categoryId: categoryMap["grocery"], name: "Spice Mix", slug: "spice-mix", description: "200g", price: "149", mrp: "299", stock: 600, image: images.dal },
    { categoryId: categoryMap["grocery"], name: "Besan Flour", slug: "besan", description: "1kg", price: "99", mrp: "199", stock: 700, image: images.dal },

    // BEAUTY
    { categoryId: categoryMap["beauty"], name: "Face Wash", slug: "face-wash", description: "Acne control", price: "249", mrp: "499", stock: 400, image: images.facewash },
    { categoryId: categoryMap["beauty"], name: "Moisturizer", slug: "moisturizer", description: "SPF 30", price: "399", mrp: "799", stock: 350, image: images.moisturizer },
    { categoryId: categoryMap["beauty"], name: "Lipstick Set", slug: "lipstick-set", description: "12 shades", price: "299", mrp: "699", stock: 300, image: images.lipstick },
    { categoryId: categoryMap["beauty"], name: "Shampoo", slug: "shampoo", description: "250ml", price: "199", mrp: "399", stock: 450, image: images.facewash },
    { categoryId: categoryMap["beauty"], name: "Conditioner", slug: "conditioner", description: "250ml", price: "199", mrp: "399", stock: 400, image: images.facewash },
    { categoryId: categoryMap["beauty"], name: "Nail Polish", slug: "nail-polish", description: "15 colors", price: "349", mrp: "799", stock: 350, image: images.lipstick },
    { categoryId: categoryMap["beauty"], name: "Eye Liner", slug: "eyeliner", description: "Waterproof", price: "149", mrp: "349", stock: 500, image: images.lipstick },
    { categoryId: categoryMap["beauty"], name: "Sunscreen", slug: "sunscreen", description: "SPF 50", price: "299", mrp: "599", stock: 400, image: images.facewash },
    { categoryId: categoryMap["beauty"], name: "Face Mask", slug: "face-mask", description: "10-pack", price: "199", mrp: "499", stock: 500, image: images.facewash },
    { categoryId: categoryMap["beauty"], name: "Hair Oil", slug: "hair-oil", description: "200ml", price: "149", mrp: "299", stock: 600, image: images.facewash },
    { categoryId: categoryMap["beauty"], name: "Body Lotion", slug: "body-lotion", description: "300ml", price: "199", mrp: "399", stock: 450, image: images.moisturizer },
    { categoryId: categoryMap["beauty"], name: "Soap Bar", slug: "soap", description: "4-pack", price: "99", mrp: "249", stock: 800, image: images.facewash },

    // SPORTS
    { categoryId: categoryMap["sports"], name: "Yoga Mat", slug: "yoga-mat", description: "6mm", price: "499", mrp: "999", stock: 300, image: images.yoga },
    { categoryId: categoryMap["sports"], name: "Dumbbells", slug: "dumbbells", description: "10kg", price: "1999", mrp: "3999", stock: 150, image: images.dumbbells },
    { categoryId: categoryMap["sports"], name: "Resistance Bands", slug: "resistance-bands", description: "5-piece", price: "399", mrp: "899", stock: 400, image: images.yoga },
    { categoryId: categoryMap["sports"], name: "Bicycle Helmet", slug: "helmet", description: "Safety", price: "799", mrp: "1599", stock: 250, image: images.yoga },
    { categoryId: categoryMap["sports"], name: "Water Bottle", slug: "water-bottle", description: "1L", price: "499", mrp: "999", stock: 500, image: images.yoga },
    { categoryId: categoryMap["sports"], name: "Jump Rope", slug: "jump-rope", description: "Speed", price: "199", mrp: "499", stock: 600, image: images.yoga },
    { categoryId: categoryMap["sports"], name: "Boxing Gloves", slug: "boxing-gloves", description: "12oz", price: "899", mrp: "1799", stock: 200, image: images.dumbbells },
    { categoryId: categoryMap["sports"], name: "Foam Roller", slug: "foam-roller", description: "Recovery", price: "599", mrp: "1199", stock: 300, image: images.yoga },
    { categoryId: categoryMap["sports"], name: "Gym Gloves", slug: "gym-gloves", description: "Lifting", price: "299", mrp: "699", stock: 400, image: images.dumbbells },
    { categoryId: categoryMap["sports"], name: "Exercise Ball", slug: "exercise-ball", description: "Pilates", price: "499", mrp: "999", stock: 280, image: images.yoga },

    // TOYS & GAMES
    { categoryId: categoryMap["toys-games"], name: "Building Blocks", slug: "blocks", description: "100-piece", price: "699", mrp: "1399", stock: 250, image: images.toys },
    { categoryId: categoryMap["toys-games"], name: "RC Car", slug: "rc-car", description: "High-speed", price: "999", mrp: "2299", stock: 200, image: images.toys },
    { categoryId: categoryMap["toys-games"], name: "Puzzle Game", slug: "puzzle", description: "500-piece", price: "399", mrp: "899", stock: 300, image: images.toys },
    { categoryId: categoryMap["toys-games"], name: "Action Figures", slug: "action-figures", description: "5-piece", price: "699", mrp: "1399", stock: 280, image: images.toys },
    { categoryId: categoryMap["toys-games"], name: "Ludo Board", slug: "ludo", description: "Classic", price: "199", mrp: "499", stock: 500, image: images.toys },
    { categoryId: categoryMap["toys-games"], name: "Chess Board", slug: "chess", description: "Wooden", price: "399", mrp: "899", stock: 350, image: images.toys },
    { categoryId: categoryMap["toys-games"], name: "Robot Toy", slug: "robot", description: "Interactive", price: "799", mrp: "1599", stock: 200, image: images.toys },
    { categoryId: categoryMap["toys-games"], name: "Fashion Doll", slug: "doll", description: "With accessories", price: "499", mrp: "999", stock: 300, image: images.toys },
    { categoryId: categoryMap["toys-games"], name: "Vehicle Set", slug: "vehicle-set", description: "6 vehicles", price: "299", mrp: "699", stock: 400, image: images.toys },
    { categoryId: categoryMap["toys-games"], name: "Learning Game", slug: "learning-game", description: "Educational", price: "599", mrp: "1299", stock: 250, image: images.toys },

    // BOOKS
    { categoryId: categoryMap["books"], name: "Self Help Book", slug: "self-help", description: "Personal growth", price: "299", mrp: "599", stock: 400, image: images.book },
    { categoryId: categoryMap["books"], name: "Science Book", slug: "science-book", description: "For kids", price: "399", mrp: "799", stock: 350, image: images.book },
    { categoryId: categoryMap["books"], name: "Cooking Guide", slug: "cooking-guide", description: "Indian recipes", price: "599", mrp: "1099", stock: 300, image: images.book },
    { categoryId: categoryMap["books"], name: "Mystery Novel", slug: "mystery-novel", description: "Fiction", price: "349", mrp: "699", stock: 400, image: images.book },
    { categoryId: categoryMap["books"], name: "Travel Guide", slug: "travel-guide", description: "India", price: "499", mrp: "999", stock: 280, image: images.book },
    { categoryId: categoryMap["books"], name: "Business Book", slug: "business-book", description: "Success", price: "399", mrp: "799", stock: 350, image: images.book },
    { categoryId: categoryMap["books"], name: "History Book", slug: "history-book", description: "India", price: "449", mrp: "849", stock: 300, image: images.book },
    { categoryId: categoryMap["books"], name: "Autobiography", slug: "autobiography", description: "Inspiring", price: "299", mrp: "599", stock: 400, image: images.book },
    { categoryId: categoryMap["books"], name: "Poetry", slug: "poetry", description: "Poems", price: "249", mrp: "499", stock: 450, image: images.book },
    { categoryId: categoryMap["books"], name: "Philosophy", slug: "philosophy", description: "Wisdom", price: "399", mrp: "799", stock: 300, image: images.book },

    // FURNITURE
    { categoryId: categoryMap["furniture"], name: "Office Chair", slug: "office-chair", description: "Ergonomic", price: "3999", mrp: "7999", stock: 100, image: images.furniture },
    { categoryId: categoryMap["furniture"], name: "Study Desk", slug: "study-desk", description: "With storage", price: "4999", mrp: "9999", stock: 80, image: images.furniture },
    { categoryId: categoryMap["furniture"], name: "Coffee Table", slug: "coffee-table", description: "Modern", price: "2999", mrp: "5999", stock: 120, image: images.furniture },
    { categoryId: categoryMap["furniture"], name: "Bookshelf", slug: "bookshelf", description: "5 shelves", price: "3499", mrp: "6999", stock: 100, image: images.furniture },
    { categoryId: categoryMap["furniture"], name: "Dining Chair Set", slug: "dining-chairs", description: "4 chairs", price: "5999", mrp: "11999", stock: 80, image: images.furniture },
    { categoryId: categoryMap["furniture"], name: "Sofa Bed", slug: "sofa-bed", description: "Convertible", price: "9999", mrp: "19999", stock: 50, image: images.furniture },
    { categoryId: categoryMap["furniture"], name: "TV Stand", slug: "tv-stand", description: "With storage", price: "2499", mrp: "4999", stock: 150, image: images.furniture },
    { categoryId: categoryMap["furniture"], name: "Wardrobe", slug: "wardrobe", description: "3-door", price: "7999", mrp: "15999", stock: 60, image: images.furniture },

    // AUTOMOTIVE
    { categoryId: categoryMap["automotive"], name: "Phone Mount", slug: "phone-mount", description: "Dashboard", price: "399", mrp: "899", stock: 500, image: images.car },
    { categoryId: categoryMap["automotive"], name: "Air Freshener", slug: "air-freshener", description: "Hanging", price: "149", mrp: "349", stock: 800, image: images.car },
    { categoryId: categoryMap["automotive"], name: "Seat Cover", slug: "seat-cover", description: "Universal", price: "599", mrp: "1299", stock: 350, image: images.car },
    { categoryId: categoryMap["automotive"], name: "Floor Mat", slug: "floor-mat", description: "4-piece", price: "799", mrp: "1699", stock: 300, image: images.car },
    { categoryId: categoryMap["automotive"], name: "Vacuum Cleaner", slug: "vacuum-cleaner", description: "Portable", price: "1999", mrp: "3999", stock: 150, image: images.car },
    { categoryId: categoryMap["automotive"], name: "Steering Cover", slug: "steering-cover", description: "Leather", price: "399", mrp: "899", stock: 400, image: images.car },
    { categoryId: categoryMap["automotive"], name: "Dash Cam", slug: "dash-cam", description: "Full HD", price: "2999", mrp: "5999", stock: 120, image: images.car },
    { categoryId: categoryMap["automotive"], name: "Organizer Bag", slug: "organizer", description: "Seat", price: "399", mrp: "899", stock: 450, image: images.car },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        stock: product.stock,
        status: ProductStatus.ACTIVE,
      },
      create: {
        sellerId: seller.id,
        categoryId: product.categoryId,
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: product.price,
        mrp: product.mrp,
        stock: product.stock,
        status: ProductStatus.ACTIVE,
        images: {
          create: {
            url: product.image,
            altText: product.name,
          },
        },
      },
    });
  }

  console.log("✅ Seed complete!");
  console.log(`✅ Added ${products.length} products with working images!`);
  console.log("\n📱 Test Accounts:");
  console.log("  Admin: admin@currentbazar.local / Password@123");
  console.log("  Custom Admin: rihaan5148@gmail.com / Apple@5148");
  console.log("  Seller: seller@currentbazar.local / Password@123");
  console.log("  Buyer: buyer@currentbazar.local / Password@123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
