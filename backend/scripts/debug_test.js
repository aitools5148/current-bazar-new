const BASE_URL = "http://localhost:5000";

async function req(method, path, body = null, token = null) {
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (token) options.headers.Authorization = `Bearer ${token}`;
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(`${BASE_URL}${path}`, options);
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    console.error(`Parse error for ${method} ${path}:`, text.substring(0, 200));
    throw new Error(`Invalid JSON response: ${text.substring(0, 100)}`);
  }
  console.log(`${method} ${path} [${res.status}]:`, JSON.stringify(data).substring(0, 200));
  if (!res.ok) throw new Error(`${res.status}: ${JSON.stringify(data)}`);
  return data;
}

async function run() {
  try {
    // Register buyer
    const buyerRes = await req("POST", "/api/auth/register", {
      name: "Test Buyer",
      email: `buyer_${Date.now()}@test.com`,
      password: "Test@1234",
    });
    const buyerToken = buyerRes.token;

    // Register seller
    const sellerRes = await req("POST", "/api/auth/register", {
      name: "Test Seller",
      email: `seller_${Date.now()}@test.com`,
      password: "Test@1234",
      role: "SELLER",
    });
    const sellerToken = sellerRes.token;

    // Get admin token
    const adminRes = await req("POST", "/api/auth/login", {
      email: "rihaan5148@gmail.com",
      password: "Apple@5148",
    });
    const adminToken = adminRes.token;

    // Get categories
    const catRes = await req("GET", "/api/categories");
    const categoryId = catRes.categories[0].id;

    console.log("\n=== SELLER TESTS ===");
    await req("GET", "/api/seller", null, sellerToken);
    
    const prodRes = await req("POST", "/api/seller/products", {
      name: `Test Product ${Date.now()}`,
      description: "Test product description",
      categoryId,
      price: 999,
      mrp: 1299,
      stock: 50,
      images: [{ url: "https://placehold.co/300", altText: "Product", sortOrder: 0 }],
    }, sellerToken);
    const productId = prodRes.product?.id;

    await req("GET", "/api/seller/products", null, sellerToken);

    console.log("\n=== ADMIN TESTS ===");
    await req("GET", "/api/admin/analytics", null, adminToken);
    await req("GET", "/api/admin/users", null, adminToken);

    console.log("\n=== CART TESTS ===");
    if (productId) {
      await req("POST", "/api/cart", { productId, quantity: 2 }, buyerToken);
      await req("GET", "/api/cart", null, buyerToken);
    }

    console.log("\n=== WISHLIST TESTS ===");
    if (productId) {
      await req("POST", "/api/wishlist", { productId }, buyerToken);
    }

    console.log("\n=== ORDER TESTS ===");
    await req("POST", "/api/orders", {}, buyerToken);
    await req("GET", "/api/orders", null, buyerToken);
  } catch (error) {
    console.error("Fatal error:", error.message);
  }
}

run();
