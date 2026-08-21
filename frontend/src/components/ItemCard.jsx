import { useState, useRef, useEffect } from "react";
import { MapPin, CheckCircle2, User, MoreVertical, Trash2 } from "lucide-react";
import { resolveItem, deleteItem } from "../api";
import MatchesModal from "./MatchesModal";

export default function ItemCard({ item, onUpdated }) {
  const [showMatches, setShowMatches] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleResolve = async () => {
    setResolving(true);
    try {
      await resolveItem(item.id);
      onUpdated();
    } catch (err) {
      console.error("Failed to resolve item:", err);
      alert(
        "Couldn't mark this item as resolved. Check the console for details.",
      );
    } finally {
      setResolving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${item.title}"? This can't be undone.`))
      return;
    setDeleting(true);
    try {
      await deleteItem(item.id);
      onUpdated();
    } catch (err) {
      console.error("Failed to delete item:", err);
      alert("Couldn't delete this item. Check the console for details.");
      setDeleting(false);
    }
  };

  return (
    <div className={`item-card ${item.status}`}>
      <div className="item-card-header">
        <span className={`badge ${item.resolved ? "found" : item.status}`}>
          {item.resolved ? "resolved" : item.status}
        </span>
        <span className="category-tag">{item.category || "Uncategorized"}</span>
      </div>

      {item.image ? (
        <div className="item-photo">
          <img src={item.image} alt={item.title} />
        </div>
      ) : (
        <div className="item-placeholder">
          {item.status === "lost" ? "🔍" : "📦"}
        </div>
      )}

      <h4>{item.title}</h4>
      <p>{item.description}</p>

      <div className="item-location">
        <MapPin size={12} /> {item.location}
      </div>

      {item.reporter_name && (
        <div className="item-reporter">
          <User size={12} /> {item.reporter_name}
          {item.reporter_contact && ` · ${item.reporter_contact}`}
        </div>
      )}

      <div className="item-bottom-row">
        {!item.resolved ? (
          <div className="item-actions">
            <button onClick={() => setShowMatches(true)}>
              Possible Matches
            </button>
            <button
              onClick={handleResolve}
              className="secondary"
              disabled={resolving}
            >
              {resolving ? "Resolving..." : "Mark Resolved"}
            </button>
          </div>
        ) : (
          <span className="resolved-tag">
            <CheckCircle2
              size={14}
              style={{ verticalAlign: "-2px", marginRight: 4 }}
            />
            Resolved
          </span>
        )}

        <div className="item-menu" ref={menuRef}>
          <button
            className="item-menu-trigger"
            onClick={() => setMenuOpen((v) => !v)}
            disabled={deleting}
            aria-label="More options"
          >
            <MoreVertical size={16} />
          </button>
          {menuOpen && (
            <div className="item-menu-dropdown">
              <button
                className="item-menu-delete"
                onClick={handleDelete}
                disabled={deleting}
              >
                <Trash2 size={14} />
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="item-menu" ref={menuRef}>
        <button
          className="item-menu-trigger"
          onClick={() => setMenuOpen((v) => !v)}
          disabled={deleting}
          aria-label="More options"
        >
          <MoreVertical size={16} />
        </button>
        {menuOpen && (
          <div className="item-menu-dropdown">
            <button
              className="item-menu-delete"
              onClick={handleDelete}
              disabled={deleting}
            >
              <Trash2 size={14} />
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        )}
      </div>

      {showMatches && (
        <MatchesModal item={item} onClose={() => setShowMatches(false)} />
      )}
    </div>
  );
}
