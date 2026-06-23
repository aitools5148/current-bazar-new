const BASE_URL = "http://localhost:5000";

async function test(name, fn) {
  try {
    console.log(`\n✓ Testing: ${name}`);
    await fn();
    console.log(`  ✓ Passed`);
  } catch (error) {
    console.error(`  ✗ Failed: ${error.message}`);
  }
}

async function req(method, path, body = null) {
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(`${BASE_URL}${path}`, options);
  const data = await res.json();
  if (!res.ok) throw new Error(`${res.status}: ${JSON.stringify(data)}`);
  return data;
}

let buyerToken, buyerUser, sellerToken, sellerUser, adminToken, adminUser;
let categoryId, productId, cartItemId, wishlistItemId, orderId;

async function run() {
  console.log("Starting comprehensive test...");

  // ==== AUTH ====
  await test("Buyer registration", async () => {
    const res = await req("POST", "/api/auth/register", {
      name: "Test Buyer",
      email: `buyer_${Date.now()}@test.com`,
      password: "Test@1234",
    });
    buyerToken = res.token;
    buyerUser = res.user;
    if (!buyerToken) throw new Error("No token received");
  });

  await test("Seller registration", async () => {
    const res = await req("POST", "/api/auth/register", {
      name: "Test Seller",
      email: `seller_${Date.now()}@test.com`,
      password: "Test@1234",
    });
    sellerToken = res.token;
    sellerUser = res.user;
    if (!sellerToken) throw new Error("No token received");
  });

  await test("Admin login", async () => {
    const res = await req("POST", "/api/auth/login", {
      email: "rihaan5148@gmail.com",
      password: "Apple@5148",
    });
    adminToken = res.token;
    adminUser = res.user;
    if (!adminToken) throw new Error("No token received");
  });

  // ==== CATEGORIES ====
  await test("Get categories", async () => {
    const res = await req("GET", "/api/categories");
    if (!res.categories || res.categories.length === 0) throw new Error("No categories found");
    categoryId = res.categories[0].id;
  });

  // ==== SELLER DASHBOARD ====
  await test("Seller get dashboard stats", async () => {
    const options = {
      method: "GET",
      headers: { Authorization: `Bearer ${sellerToken}` },
    };
    const res = await fetch(`${BASE_URL}/api/seller`, options);
    const data = await res.json();
    if (!data.stats) throw new Error("No stats in response");
  });

  await test("Seller create product", async () => {
    const options = {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${sellerToken}` },
      body: JSON.stringify({
        name: `Test Product ${Date.now()}`,
        description: "Test product description",
        categoryId,
        price: 999,
        mrp: 1299,
        stock: 50,
        images: [{ url: "https://placehold.co/300", altText: "Product", sortOrder: 0 }],
      }),
    };
    const res = await fetch(`${BASE_URL}/api/seller/products`, options);
    const data = await res.json();
    if (!data.product) throw new Error("No product in response");
    productId = data.product.id;
  });

  await test("Seller get products", async () => {
    const options = {
      method: "GET",
      headers: { Authorization: `Bearer ${sellerToken}` },
    };
    const res = await fetch(`${BASE_URL}/api/seller/products`, options);
    const data = await res.json();
    if (!data.products || data.products.length === 0) throw new Error("No products found");
  });

  // ==== ADMIN DASHBOARD ====
  await test("Admin get analytics", async () => {
    const options = {
      method: "GET",
      headers: { Authorization: `Bearer ${adminToken}` },
    };
    const res = await fetch(`${BASE_URL}/api/admin/analytics`, options);
    const data = await res.json();
    if (!data.analytics) throw new Error("No analytics in response");
  });

  await test("Admin get users", async () => {
    const options = {
      method: "GET",
      headers: { Authorization: `Bearer ${adminToken}` },
    };
    const res = await fetch(`${BASE_URL}/api/admin/users`, options);
    const data = await res.json();
    if (!data.users || data.users.length === 0) throw new Error("No users found");
  });

  await test("Admin get products", async () => {
    const options = {
      method: "GET",
      headers: { Authorization: `Bearer ${adminToken}` },
    };
    const res = await fetch(`${BASE_URL}/api/admin/products`, options);
    const data = await res.json();
    if (!data.products === undefined) throw new Error("No products in response");
  });

  await test("Admin get orders", async () => {
    const options = {
      method: "GET",
      headers: { Authorization: `Bearer ${adminToken}` },
    };
    const res = await fetch(`${BASE_URL}/api/admin/orders`, options);
    const data = await res.json();
    if (!data.orders === undefined) throw new Error("No orders in response");
  });

  // ==== CART ====
  await test("Buyer add to cart", async () => {
    const options = {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({
        productId,
        quantity: 2,
      }),
    };
    const res = await fetch(`${BASE_URL}/api/cart`, options);
    const data = await res.json();
    if (!data.item) throw new Error("No item in response");
    cartItemId = data.item.id;
  });

  await test("Buyer get cart", async () => {
    const options = {
      method: "GET",
      headers: { Authorization: `Bearer ${buyerToken}` },
    };
    const res = await fetch(`${BASE_URL}/api/cart`, options);
    const data = await res.json();
    if (!data.items || data.items.length === 0) throw new Error("Cart is empty");
    if (!data.summary) throw new Error("No summary in response");
  });

  await test("Buyer update cart item", async () => {
    const options = {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({ quantity: 5 }),
    };
    const res = await fetch(`${BASE_URL}/api/cart/items/${cartItemId}`, options);
    const data = await res.json();
    if (!data.message) throw new Error("No message in response");
  });

  // ==== WISHLIST ====
  await test("Buyer add to wishlist", async () => {
    const options = {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({ productId }),
    };
    const res = await fetch(`${BASE_URL}/api/wishlist`, options);
    const data = await res.json();
    if (!data.item) throw new Error("No item in response");
    wishlistItemId = data.item.id;
  });

  await test("Buyer get wishlist", async () => {
    const options = {
      method: "GET",
      headers: { Authorization: `Bearer ${buyerToken}` },
    };
    const res = await fetch(`${BASE_URL}/api/wishlist`, options);
    const data = await res.json();
    if (!data.items) throw new Error("No items in response");
  });

  // ==== ORDERS ====
  await test("Buyer place order", async () => {
    const options = {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({}),
    };
    const res = await fetch(`${BASE_URL}/api/orders`, options);
    const data = await res.json();
    if (!data.order) throw new Error("No order in response");
    orderId = data.order.id;
  });

  await test("Buyer get orders", async () => {
    const options = {
      method: "GET",
      headers: { Authorization: `Bearer ${buyerToken}` },
    };
    const res = await fetch(`${BASE_URL}/api/orders`, options);
    const data = await res.json();
    if (!data.orders || data.orders.length === 0) throw new Error("No orders found");
  });

  await test("Admin update order status", async () => {
    const options = {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: "CONFIRMED" }),
    };
    const res = await fetch(`${BASE_URL}/api/admin/orders/${orderId}/status`, options);
    const data = await res.json();
    if (!data.order) throw new Error("No order in response");
  });

  // ==== SELLER ARCHIVE PRODUCT ====
  await test("Seller archive product", async () => {
    const options = {
      method: "DELETE",
      headers: { Authorization: `Bearer ${sellerToken}` },
    };
    const res = await fetch(`${BASE_URL}/api/seller/products/${productId}`, options);
    const data = await res.json();
    if (!data.message) throw new Error("No message in response");
  });

  console.log("\n✓ All tests completed!");
}

run();
