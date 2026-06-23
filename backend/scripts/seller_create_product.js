(async ()=>{
  try {
    const base = 'http://localhost:5000';
    const seller = { email: 'seller@currentbazar.local', password: 'Password@123' };
    let r = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(seller) });
    let j = await r.json(); console.log('Seller login:', j.token? 'OK':'FAIL'); const token = j.token; const headers = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
    // get categories
    r = await fetch(base + '/api/categories'); j = await r.json(); const cat = j.categories?.[0]; console.log('Using category', cat?.id || cat?.slug);
    // create product
    const payload = { name: 'Automated Test Product', categoryId: cat?.id, description: 'Created by smoke script', price: 199, mrp: 249, stock: 10, status: 'ACTIVE', images: [{ url: 'https://placehold.co/600x400', altText: 'Test' }] };
    r = await fetch(base + '/api/seller/products', { method: 'POST', headers, body: JSON.stringify(payload) }); console.log('Create product status', r.status); const text = await r.text();
    try { j = JSON.parse(text); console.log('Created product id', j.product?.id); } catch(e) { console.log('Create product response:', text); }
    r = await fetch(base + '/api/seller/products', { headers }); j = await r.json(); console.log('Seller products count', (j.products||[]).length);
    r = await fetch(base + '/api/admin/products', { headers }); j = await r.json(); console.log('Admin products count', (j.products||[]).length);
  } catch(e){ console.error(e); process.exit(1); }
})();
