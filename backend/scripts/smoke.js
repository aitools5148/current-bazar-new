(async ()=>{
  try {
    const base = 'http://localhost:5000';
    const buyer = { email: 'buyer@currentbazar.local', password: 'Password@123' };
    const loginRes = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(buyer) });
    const loginJson = await loginRes.json();
    console.log('Login:', loginJson.token ? 'OK' : 'FAIL');
    const token = loginJson.token;
    const headers = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };

    const productsRes = await fetch(base + '/api/products');
    const productsJson = await productsRes.json();
    const prod = (productsJson.items && productsJson.items[0]) || productsJson[0];
    console.log('Found product id:', prod?.id);
    const pid = prod?.id;
    if (!pid) { console.error('No product found'); process.exit(1); }

    const addCart = await fetch(base + '/api/cart/items', { method: 'POST', headers, body: JSON.stringify({ productId: pid, quantity: 1 }) });
    console.log('Add to cart status', addCart.status);

    const addWishlist = await fetch(base + '/api/wishlist/items', { method: 'POST', headers, body: JSON.stringify({ productId: pid }) });
    console.log('Add to wishlist status', addWishlist.status);

    const getReviews = await fetch(base + '/api/products/' + pid + '/reviews');
    console.log('/reviews GET status', getReviews.status);

    const postReview = await fetch(base + '/api/products/' + pid + '/reviews', { method: 'POST', headers, body: JSON.stringify({ rating: 5, title: 'Nice', comment: 'Great product' }) });
    console.log('Post review status', postReview.status);

    const cartRes = await fetch(base + '/api/cart', { headers });
    const cartJson = await cartRes.json();
    console.log('Cart items', cartJson.items?.length);

    const placeOrder = await fetch(base + '/api/orders', { method: 'POST', headers, body: JSON.stringify({}) });
    const placeJson = await placeOrder.json();
    console.log('Order placed:', placeJson.order?.orderNumber);

    const ordersRes = await fetch(base + '/api/orders', { headers });
    const ordersJson = await ordersRes.json();
    console.log('Orders count', ordersJson.orders?.length);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
