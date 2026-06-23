(async ()=>{
  try {
    const base = 'http://localhost:5000';
    const sellerCred = { email: 'seller@currentbazar.local', password: 'Password@123' };
    let r = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sellerCred) });
    let j = await r.json(); console.log('Seller login:', j.token? 'OK':'FAIL'); const sellerToken = j.token;
    let headers = { Authorization: 'Bearer ' + sellerToken, 'Content-Type': 'application/json' };
    r = await fetch(base + '/api/seller', { headers }); console.log('/api/seller', r.status); j = await r.json(); console.log('seller.stats:', j.stats? 'ok':'no-stats');
    r = await fetch(base + '/api/seller/products', { headers }); console.log('/api/seller/products', r.status); j = await r.json(); console.log('products:', (j.products||[]).length);
    r = await fetch(base + '/api/seller/orders', { headers }); console.log('/api/seller/orders', r.status); j = await r.json(); console.log('orders:', (j.orders||[]).length);

    const adminCred = { email: 'admin@currentbazar.local', password: 'Password@123' };
    r = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(adminCred) }); j = await r.json(); console.log('Admin login:', j.token? 'OK':'FAIL'); const adminToken = j.token;
    headers = { Authorization: 'Bearer ' + adminToken, 'Content-Type': 'application/json' };
    r = await fetch(base + '/api/admin/analytics', { headers }); console.log('/api/admin/analytics', r.status); j = await r.json(); console.log('analytics keys', Object.keys(j.analytics||{}));
    r = await fetch(base + '/api/admin/users', { headers }); console.log('/api/admin/users', r.status); j = await r.json(); console.log('users', (j.users||[]).length);
    r = await fetch(base + '/api/admin/products', { headers }); console.log('/api/admin/products', r.status); j = await r.json(); console.log('products', (j.products||[]).length);
    r = await fetch(base + '/api/admin/orders', { headers }); console.log('/api/admin/orders', r.status); j = await r.json(); console.log('orders', (j.orders||[]).length);
  } catch(e) { console.error(e); process.exit(1); }
})();
