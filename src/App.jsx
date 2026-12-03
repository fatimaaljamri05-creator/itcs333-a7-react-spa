import { useState, useEffect } from "react";

export default function App() {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Fetch all items on mount
  useEffect(() => {
    fetchItems();
  }, []);

  async function fetchItems() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/items");
      if (!res.ok) throw new Error(`Failed to load items (${res.status})`);
      const data = await res.json();
      setItems(data);
    } catch (err) {
      setError(err.message || "Error loading items");
    } finally {
      setLoading(false);
    }
  }

  // Fetch single item details (or fall back to local item)
  async function handleSelectItem(id) {
    setError(null);
    try {
      const res = await fetch(`/api/items/${id}`);
      if (!res.ok) throw new Error(`Failed to load item (${res.status})`);
      const data = await res.json();
      setSelectedItem(data);
    } catch (err) {
      setError(err.message || "Error loading item details");
    }
  }

  // Create a new item
  async function handleAddItem(e) {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          title: name.trim(), // included in case mock API expects 'title'
          description: description.trim(),
        }),
      });
      if (!res.ok) throw new Error(`Failed to add item (${res.status})`);
      const created = await res.json();
      setItems((prev) => [...prev, created]);
      setName("");
      setDescription("");
    } catch (err) {
      setError(err.message || "Error creating item");
    } finally {
      setSubmitting(false);
    }
  }

  // Delete an item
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

      {/* Error State */}
      {error && (
        <div role="alert" style={{ color: "crimson", marginBottom: "1rem" }}>
          <p>Error: {error}</p>
          <button type="button" onClick={fetchItems}>
            Retry
          </button>
        </div>
      )}

      {/* Add Item Form */}
      <form onSubmit={handleAddItem} style={{ marginBottom: "2rem" }}>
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

      {/* Loading State */}
      {loading ? (
        <p>Loading items...</p>
      ) : (
        <div style={{ display: "flex", gap: "2rem" }}>
          {/* List View */}
          <div style={{ flex: 1 }}>
            <h2>Item List</h2>
            {items.length === 0 ? (
              <p>No items found.</p>
            ) : (
              <ul>
                {items.map((item) => (
                  <li key={item.id} style={{ marginBottom: "0.5rem" }}>
                    <button
                      type="button"
                      onClick={() => handleSelectItem(item.id)}
                      style={{ marginRight: "0.5rem" }}
                    >
                      {item.name || item.title || `Item #${item.id}`}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id)}
                      aria-label={`Delete ${item.name || item.title || item.id}`}
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Detail View */}
          {selectedItem && (
            <div style={{ flex: 1, border: "1px solid #ccc", padding: "1rem" }}>
              <h2>Item Details</h2>
              <p>
                <strong>ID:</strong> {selectedItem.id}
              </p>
              <p>
                <strong>Name:</strong> {selectedItem.name || selectedItem.title}
              </p>
              {selectedItem.description && (
                <p>
                  <strong>Description:</strong> {selectedItem.description}
                </p>
              )}
              <button type="button" onClick={() => setSelectedItem(null)}>
                Close
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}