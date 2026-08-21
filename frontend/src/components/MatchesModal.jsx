import { useEffect, useState } from "react";
import { getMatches } from "../api";

export default function MatchesModal({ item, onClose }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMatches(item.id)
      .then((res) => setMatches(res.data))
      .finally(() => setLoading(false));
  }, [item.id]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Possible matches for "{item.title}"</h3>
        {loading && <p>Searching...</p>}
        {!loading && matches.length === 0 && (
          <p>No likely matches yet — check back later.</p>
        )}
        {matches.map(({ item: m, score }) => (
          <div key={m.id} className="match-row">
            <strong>{m.title}</strong>
            <span className="confidence">{Math.round(score * 100)}% match</span>
            <p>{m.description}</p>
            <p className="muted">{m.location}</p>
          </div>
        ))}
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
