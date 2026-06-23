(async ()=>{
  try{
    const { PrismaClient } = await import('../src/generated/prisma/client.js');
    const prisma = new PrismaClient();
    const sellers = await prisma.sellerProfile.findMany();
    console.log('SellerProfiles:', sellers);
    await prisma.$disconnect();
  }catch(e){ console.error(e); process.exit(1); }
})();
