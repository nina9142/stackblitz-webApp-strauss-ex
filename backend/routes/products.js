const express = require("express");
const { listProducts, products } = require("../data/products");
const { authenticate, requireAdmin } = require("../middleware/auth");

const productRouter = express.Router();

// GET /api/products?page=&limit=&search=&category=&minPrice=&maxPrice=
productRouter.get("/", (req, res) => {
  const page = parseInt(req.query.page || "1", 10);
  const limit = parseInt(req.query.limit || "10", 10);
  const search = (req.query.search || "").toString().toLowerCase();
  const category = req.query.category || "";
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;

  let data = listProducts();

  if (search) {
    data = data.filter((p) => p.name.toLowerCase().includes(search));
  }
  if (category) {
    data = data.filter((p) => p.category === category);
  }
  if (!isNaN(minPrice)) {
    data = data.filter((p) => p.price >= minPrice);
  }
  if (!isNaN(maxPrice)) {
    data = data.filter((p) => p.price <= maxPrice);
  }

  const total = data.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const start = (safePage - 1) * limit;
  const end = start + limit;

  res.json({
    data: data.slice(start, end),
    page: safePage,
    limit,
    total,
    totalPages
  });
});

// GET /api/products/:id
productRouter.get("/:id", (req, res) => {
  const p = listProducts().find((x) => x.id === req.params.id);
  if (!p) return res.status(404).json({ message: "Product not found" });
  res.json(p);
});

// POST /api/products (admin)
productRouter.post("/", authenticate, requireAdmin, (req, res) => {
  const { name, sku, price, category, description } = req.body || {};
  if (!name || !sku || price == null || !category || !description) {
    return res.status(400).json({ message: "All fields are required" });
  }
  const nextId = (products.length ? Number(products[products.length - 1].id) + 1 : 1).toString();
  const product = {
    id: nextId,
    name,
    sku,
    price: Number(price),
    currency: "USD",
    category,
    description,
    isActive: true
  };
  products.push(product);
  res.status(201).json(product);
});

// PUT /api/products/:id (admin)
productRouter.put("/:id", authenticate, requireAdmin, (req, res) => {
  const idx = products.findIndex((p) => p.id === req.params.id && p.isActive);
  if (idx === -1) return res.status(404).json({ message: "Product not found" });

  const { name, price, category, description } = req.body || {};
  if (!name || price == null || !category || !description) {
    return res.status(400).json({ message: "All fields are required" });
  }

  products[idx] = {
    ...products[idx],
    name,
    price: Number(price),
    category,
    description
  };
  res.json(products[idx]);
});

// DELETE /api/products/:id (admin)
productRouter.delete("/:id", authenticate, requireAdmin, (req, res) => {
  const idx = products.findIndex((p) => p.id === req.params.id && p.isActive);
  if (idx === -1) return res.status(404).json({ message: "Product not found" });

  products[idx].isActive = false;
  res.json(products[idx]);
});

// POST /api/products/bulk-discount (admin)
productRouter.post("/bulk-discount", authenticate, requireAdmin, (req, res) => {
  const { productIds, discountPercent } = req.body || {};
  if (!Array.isArray(productIds) || productIds.length === 0) {
    return res.status(400).json({ message: "productIds array is required" });
  }
  const d = Number(discountPercent);
  if (isNaN(d) || d <= 0 || d >= 100) {
    return res.status(400).json({ message: "discountPercent must be between 0 and 100" });
  }

  const factor = 1 - d / 100;
  const updated = [];
  for (const p of products) {
    if (p.isActive && productIds.includes(p.id)) {
      p.price = Number((p.price * factor).toFixed(2));
      updated.push(p);
    }
  }

  res.json({ updated, discountPercent: d });
});

module.exports = { productRouter };
