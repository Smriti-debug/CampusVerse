import { useEffect, useState } from "react";
import { PackageSearch } from "lucide-react";
import { getItems } from "../api";
import ItemForm from "../components/ItemForm";
import ItemCard from "../components/ItemCard";
import { useSearchParams } from "react-router-dom";

export default function LostFound() {
  const [allItems, setAllItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q")?.toLowerCase() || "";

  const load = () => {
    setLoading(true);
    getItems() // fetch everything, filter client-side below
      .then((res) => setAllItems(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const items = allItems
    .filter((item) => {
      if (filter === "all") return true;
      if (filter === "resolved") return item.resolved;
      return item.status === filter && !item.resolved;
    })
    .filter((item) => {
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query)
      );
    });

  return (
    <div className="page">
      <div className="section-heading">
        <div>
          <span className="section-label">CAMPUS</span>
          <h2>Lost & Found</h2>
        </div>
      </div>

      <ItemForm onCreated={load} />

      <div className="filter-bar">
        {["all", "lost", "found", "resolved"].map((f) => (
          <button
            key={f}
            className={filter === f ? "active" : ""}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {loading && <p className="empty-state">Loading...</p>}
      {!loading && items.length === 0 && (
        <div className="empty-state">
          <PackageSearch size={32} style={{ marginBottom: 10, opacity: 0.4 }} />
          <p>No items here yet.</p>
        </div>
      )}

      <div className="item-grid">
        {items.map((item) => (
          <ItemCard key={item.id} item={item} onUpdated={load} />
        ))}
      </div>
    </div>
  );
}
