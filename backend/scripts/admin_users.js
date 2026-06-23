(async()=>{
  const base='http://localhost:5000';
  const admin={email:'admin@currentbazar.local',password:'Password@123'};
  const r=await fetch(base+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(admin)});
  const j=await r.json(); console.log('token', !!j.token);
  const h={Authorization:'Bearer '+j.token,'Content-Type':'application/json'};
  const u=await fetch(base+'/api/admin/users',{headers:h}); const users=await u.json(); console.log(JSON.stringify(users, null, 2));
})();
