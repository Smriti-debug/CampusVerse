import { useState } from "react";
import { createItem } from "../api";

const CATEGORY_OPTIONS = [
  "Electronics",
  "ID Card / Documents",
  "Books & Stationery",
  "Clothing & Accessories",
  "Other",
];

const initialForm = {
  title: "",
  description: "",
  status: "lost",
  location: "",
  reporter_name: "",
  reporter_contact: "",
  category: "",
};

export default function ItemForm({ onCreated }) {
  const [form, setForm] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    setImageFile(e.target.files?.[0] || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        // Leave category out entirely if unset, so backend can auto-assign.
        if (key === "category" && !value) return;
        payload.append(key, value);
      });
      if (imageFile) payload.append("image", imageFile);

      await createItem(payload);
      setForm(initialForm);
      setImageFile(null);
      onCreated();
    } catch (err) {
      console.error("Failed to create item:", err);
      alert("Couldn't post — check all required fields are filled in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="item-form">
      <div className="status-toggle">
        <label>
          <input
            type="radio"
            name="status"
            value="lost"
            checked={form.status === "lost"}
            onChange={handleChange}
          />{" "}
          Lost
        </label>
        <label>
          <input
            type="radio"
            name="status"
            value="found"
            checked={form.status === "found"}
            onChange={handleChange}
          />{" "}
          Found
        </label>
      </div>

      <input
        name="title"
        placeholder="Item title"
        value={form.title}
        onChange={handleChange}
        required
      />

      <textarea
        name="description"
        placeholder="Description"
        value={form.description}
        onChange={handleChange}
        required
      />

      <select name="category" value={form.category} onChange={handleChange}>
        <option value="">Auto-detect category</option>
        {CATEGORY_OPTIONS.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <input
        name="location"
        placeholder="Location"
        value={form.location}
        onChange={handleChange}
        required
      />

      <input
        name="reporter_name"
        placeholder="Your name"
        value={form.reporter_name}
        onChange={handleChange}
        required
      />

      <input
        name="reporter_contact"
        placeholder="Contact (phone/email)"
        value={form.reporter_contact}
        onChange={handleChange}
        required
      />

      <input type="file" accept="image/*" onChange={handleFileChange} />

      <button type="submit" disabled={submitting}>
        {submitting ? "Posting..." : "Post"}
      </button>
    </form>
  );
}
