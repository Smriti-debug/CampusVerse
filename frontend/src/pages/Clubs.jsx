import { useEffect, useState } from "react";
import { getClubs, createClub } from "../api";
import ClubCard from "../components/ClubCard";

const initialForm = { name: "", description: "" };

export default function Clubs() {
  const [clubs, setClubs] = useState([]);
  const [form, setForm] = useState(initialForm);

  const load = () => getClubs().then((res) => setClubs(res.data));
  useEffect(() => {
    load();
  }, []);
  const handleSubmit = async (e) => {
    e.preventDefault();
    await createClub(form);
    setForm(initialForm);
    load();
  };

  return (
    <div className="page">
      <h2>Clubs</h2>
      <form onSubmit={handleSubmit} className="club-form">
        <input
          placeholder="Club name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />
        <button type="submit">Add Club</button>
      </form>

      {clubs.length === 0 && (
        <p className="empty-state">No clubs listed yet.</p>
      )}
      {clubs.map((c) => (
        <ClubCard key={c.id} club={c} />
      ))}
    </div>
  );
}
