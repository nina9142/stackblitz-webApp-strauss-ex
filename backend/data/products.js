const categories = ["Electronics", "Books", "Clothing", "Home", "Sports"];

const products = [];

function initProducts() {
  if (products.length > 0) return;
  for (let i = 1; i <= 80; i++) {
    const category = categories[i % categories.length];
    products.push({
      id: i.toString(),
      name: `Product ${i}`,
      sku: `SKU-${i}`,
      price: Number((Math.random() * 100 + 10).toFixed(2)),
      currency: "USD",
      category,
      description: `Sample description for product ${i}`,
      isActive: true
    });
  }
}

function listProducts() {
  initProducts();
  return products.filter((p) => p.isActive);
}

module.exports = { products, listProducts };
