import React, { useEffect, useState } from "react";
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  applyBulkDiscount
} from "../api";
import { useAuth } from "../context/AuthContext";

const emptyForm = { id: "", name: "", sku: "", price: "", category: "", description: "" };

const AdminPage = () => {
  const { logout, user } = useAuth();
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [form, setForm] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [discount, setDiscount] = useState("");
  const [error, setError] = useState("");

  const load = async (p = page) => {
    try {
      const res = await fetchProducts({ page: p, limit: 10 });
      setProducts(res.data.data);
      setPage(res.data.page);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      setError(err.response?.data?.message || "Error loading products");
    }
  };

  useEffect(() => {
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (isEditing) {
        await updateProduct(form.id, {
          name: form.name,
          price: Number(form.price),
          category: form.category,
          description: form.description
        });
      } else {
        await createProduct({
          name: form.name,
          sku: form.sku,
          price: Number(form.price),
          category: form.category,
          description: form.description
        });
      }
      setForm(emptyForm);
      setIsEditing(false);
      await load(page);
    } catch (err) {
      setError(err.response?.data?.message || "Error saving product");
    }
  };

  const startEdit = (p) => {
    setForm({
      id: p.id,
      name: p.name,
      sku: p.sku,
      price: p.price,
      category: p.category,
      description: p.description
    });
    setIsEditing(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await deleteProduct(id);
      await load(page);
    } catch (err) {
      setError(err.response?.data?.message || "Error deleting product");
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBulkDiscount = async () => {
    setError("");
    const d = Number(discount);
    if (isNaN(d) || d <= 0 || d >= 100) {
      setError("Discount must be between 0 and 100");
      return;
    }
    if (selectedIds.length === 0) {
      setError("No products selected");
      return;
    }
    try {
      await applyBulkDiscount(selectedIds, d);
      setDiscount("");
      setSelectedIds([]);
      await load(page);
    } catch (err) {
      setError(err.response?.data?.message || "Error applying discount");
    }
  };

  const handlePrev = () => {
    if (page > 1) load(page - 1);
  };

  const handleNext = () => {
    if (page < totalPages) load(page + 1);
  };

  return (
    <div>
      <h1>Admin Panel</h1>
      <p>
        Logged in as: {user?.email} ({user?.role})
      </p>
      <button onClick={logout}>Logout</button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h2>{isEditing ? "Edit Product" : "Add Product"}</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Name:</label>
          <input name="name" value={form.name} onChange={handleChange} required />
        </div>
        <div>
          <label>SKU:</label>
          <input
            name="sku"
            value={form.sku}
            onChange={handleChange}
            required={!isEditing}
          />
        </div>
        <div>
          <label>Price:</label>
          <input
            name="price"
            type="number"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Category:</label>
          <input
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Description:</label>
          <input
            name="description"
            value={form.description}
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit">{isEditing ? "Update" : "Create"}</button>
        {isEditing && (
          <button
            type="button"
            onClick={() => {
              setForm(emptyForm);
              setIsEditing(false);
            }}
          >
            Cancel
          </button>
        )}
      </form>

      <h2>Products</h2>
      <div>
        <label>Discount %:</label>
        <input
          type="number"
          value={discount}
          onChange={(e) => setDiscount(e.target.value)}
        />
        <button onClick={handleBulkDiscount}>Apply to selected</button>
      </div>

      <table border="1" cellPadding="4">
        <thead>
          <tr>
            <th>Select</th>
            <th>Name</th>
            <th>SKU</th>
            <th>Price</th>
            <th>Category</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(p.id)}
                  onChange={() => toggleSelect(p.id)}
                />
              </td>
              <td>{p.name}</td>
              <td>{p.sku}</td>
              <td>${p.price}</td>
              <td>{p.category}</td>
              <td>{p.description}</td>
              <td>
                <button onClick={() => startEdit(p)}>Edit</button>
                <button onClick={() => handleDelete(p.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div>
        <button onClick={handlePrev} disabled={page <= 1}>
          Prev
        </button>
        <span>
          Page {page} / {totalPages}
        </span>
        <button onClick={handleNext} disabled={page >= totalPages}>
          Next
        </button>
      </div>
    </div>
  );
};

export default AdminPage;
