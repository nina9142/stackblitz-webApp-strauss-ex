import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchProducts } from "../api";

const CustomerHome = () => {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [categories, setCategories] = useState([]);

  const buildParams = (p) => {
    const params = { page: p, limit: 10 };
    if (search) params.search = search;
    if (category) params.category = category;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    return params;
  };

  const load = async (p = 1) => {
    const res = await fetchProducts(buildParams(p));
    setProducts(res.data.data);
    setPage(res.data.page);
    setTotalPages(res.data.totalPages);

    const uniqueCategories = Array.from(
      new Set(res.data.data.map((prod) => prod.category))
    );
    setCategories((prev) =>
      Array.from(new Set([...prev, ...uniqueCategories]))
    );
  };

  useEffect(() => {
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    load(1);
  };

  const handlePrev = () => {
    if (page > 1) load(page - 1);
  };

  const handleNext = () => {
    if (page < totalPages) load(page + 1);
  };

  const handleClearFilters = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    load(1);
  };

  return (
    <div>
      <h1>Products</h1>

      <form onSubmit={handleFilterSubmit} style={{ marginBottom: "1rem" }}>
        <div>
          <input
            placeholder="Search by name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div>
          <label>Category: </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Min price: </label>
          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
        </div>
        <div>
          <label>Max price: </label>
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>

        <button type="submit">Apply filters</button>
        <button type="button" onClick={handleClearFilters}>
          Clear
        </button>
      </form>

      <ul>
        {products.map((p) => (
          <li key={p.id}>
            <Link to={`/product/${p.id}`}>
              {p.name} - ${p.price} ({p.category})
            </Link>
          </li>
        ))}
      </ul>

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

export default CustomerHome;
