import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import { getNotices, createNotice } from "../api";
import NoticeCard from "../components/NoticeCard";

const initialForm = { title: "", body: "", club_or_dept: "" };

export default function Notices() {
  const [notices, setNotices] = useState([]);
  const [form, setForm] = useState(initialForm);

  const load = () => getNotices().then((res) => setNotices(res.data));
  useEffect(() => {
    load();
  }, []);
  const handleSubmit = async (e) => {
    e.preventDefault();
    await createNotice(form);
    setForm(initialForm);
    load();
  };

  return (
    <div className="page">
      <div className="section-heading">
        <div>
          <span className="section-label">CAMPUS</span>
          <h2>Notices</h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="notice-form">
        <input
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <textarea
          placeholder="Notice body"
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          required
        />
        <input
          placeholder="Club/Dept"
          value={form.club_or_dept}
          onChange={(e) => setForm({ ...form, club_or_dept: e.target.value })}
        />
        <button type="submit">Post Notice</button>
      </form>

      {notices.length === 0 && (
        <div className="empty-state">
          <Megaphone size={32} style={{ marginBottom: 10, opacity: 0.4 }} />
          <p>No notices yet.</p>
        </div>
      )}
      {notices.map((n) => (
        <NoticeCard key={n.id} notice={n} />
      ))}
    </div>
  );
}
