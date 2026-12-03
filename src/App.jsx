import { useState, useEffect, useCallback } from "react";

function ItemList({ items, selectedId, onSelect, onDelete }) {
  if (items.length === 0) {
    return <p>No items found.</p>;
  }

  return (
    <div style={{ flex: 1 }}>
      <h2>Item List</h2>
      <ul>
        {items.map((item) => {
          const label = item.name || item.title || `Item #${item.id}`;
          const isSelected = selectedId === item.id;
          return (
            <li key={item.id} style={{ marginBottom: "0.5rem" }}>
              <button
                type="button"
                onClick={() => onSelect(item)}
                style={{
                  marginRight: "0.5rem",
                  fontWeight: isSelected ? "bold" : "normal",
                }}
              >
                {label}
              </button>
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                aria-label={`Delete ${label}`}
              >
                Delete
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ItemDetail({ item, onClose }) {
  if (!item) return null;

  const title = item.name || item.title || `Item #${item.id}`;

  return (
    <div style={{ flex: 1, border: "1px solid #ccc", padding: "1rem" }}>
      <h2>Item Details</h2>
      <p>
        <strong>ID:</strong> {item.id}
      </p>
      <p>
        <strong>Name:</strong> {title}
      </p>
      {item.price !== undefined && item.price !== null && (
        <p>
          <strong>Price:</strong> ${item.price}
        </p>
      )}
      {item.description && (
        <p>
          <strong>Description:</strong> {item.description}
        </p>
      )}
      <button type="button" onClick={onClose}>
        Close
      </button>
    </div>
  );
}

function AddItemForm({ onAdd, submitting }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;

    const payload = {
      name: name.trim(),
      title: name.trim(),
      description: description.trim(),
    };
    if (price !== "") {
      payload.price = Number(price);
    }

    const success = await onAdd(payload);
    if (success) {
      setName("");
      setDescription("");
      setPrice("");
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: "2rem" }}>
      <h2>Add Item</h2>
      <div style={{ marginBottom: "0.5rem" }}>
        <label htmlFor="item-name">Name: </label>
        <input
          id="item-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Item name"
          required
        />
      </div>
      <div style={{ marginBottom: "0.5rem" }}>
        <label htmlFor="item-price">Price: </label>
        <input
          id="item-price"
          type="number"
          step="any"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price"
        />
      </div>
      <div style={{ marginBottom: "0.5rem" }}>
        <label htmlFor="item-desc">Description: </label>
        <input
          id="item-desc"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
        />
      </div>
      <button type="submit" disabled={submitting}>
        {submitting ? "Adding..." : "Add Item"}
      </button>
    </form>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/items");
      if (!res.ok) throw new Error(`Failed to load items (${res.status})`);
      const data = await res.json();
      setItems(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      setError(err.message || "Error loading items");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  function handleSelectItem(item) {
    setSelectedItem(item);
  }

  async function handleAddItem(payload) {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Failed to add item (${res.status})`);
      const created = await res.json();
      const newItem = created.item || created;
      setItems((prev) => [...prev, newItem]);
      return true;
    } catch (err) {
      setError(err.message || "Error creating item");
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteItem(id) {
    setError(null);
    try {
      const res = await fetch(`/api/items/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Failed to delete item (${res.status})`);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (selectedItem?.id === id) {
        setSelectedItem(null);
      }
    } catch (err) {
      setError(err.message || "Error deleting item");
    }
  }

  return (
    <div style={{ maxWidth: "700px", margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h1>Items</h1>

      {error && (
        <div role="alert" style={{ color: "crimson", marginBottom: "1rem" }}>
          <p>Error: {error}</p>
          <button type="button" onClick={fetchItems}>
            Retry
          </button>
        </div>
      )}

      <AddItemForm onAdd={handleAddItem} submitting={submitting} />

      {loading ? (
        <p>Loading items...</p>
      ) : (
        <div style={{ display: "flex", gap: "2rem" }}>
          <ItemList
            items={items}
            selectedId={selectedItem?.id ?? null}
            onSelect={handleSelectItem}
            onDelete={handleDeleteItem}
          />
          <ItemDetail item={selectedItem} onClose={() => setSelectedItem(null)} />
        </div>
      )}
    </div>
  );
}