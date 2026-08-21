import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  ArrowRight,
  MapPin,
  Megaphone,
  Users,
  ArrowUpRight,
} from "lucide-react";
import { getStats, getItems, getNotices, getClubs } from "../api";

export default function Home() {
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [notices, setNotices] = useState([]);
  const [clubs, setClubs] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/lost-found?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/lost-found");
    }
  };

  useEffect(() => {
    getStats().then((res) => setStats(res.data));
    getItems().then((res) => setItems(res.data.slice(0, 3)));
    getNotices().then((res) => setNotices(res.data.slice(0, 3)));
    getClubs().then((res) => setClubs(res.data.slice(0, 3)));
  }, []);

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-badge">Texas College · Campus Reimagined</span>
          <h1>
            Lost it? <span>Find it here.</span>
          </h1>
          <p>
            One place for lost & found, notices, and clubs — instead of five
            WhatsApp groups nobody checks.
          </p>
          <form className="search-box" onSubmit={handleSearch}>
            <Search size={16} />
            <input
              placeholder="Search lost items, notices, clubs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
          <div className="hero-actions">
            <Link to="/lost-found" className="primary-button">
              Report an Item <ArrowRight size={15} />
            </Link>
            <Link to="/notices" className="secondary-button">
              View Notices
            </Link>
          </div>
        </div>

        <div className="hero-decoration">
          <div className="hero-circle" />
          <div className="hero-card hero-card-one">
            <span>👛</span>
            <div>
              <strong>Wallet Found</strong>
              <small>Canteen · 2h ago</small>
            </div>
          </div>
          <div className="hero-card hero-card-two">
            <span>🔌</span>
            <div>
              <strong>Charger Lost</strong>
              <small>Library · 5h ago</small>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      {stats && (
        <div className="stats-grid">
          <Link to="/lost-found" className="stat-card">
            <span className="stat-icon lost-icon">😟</span>
            <div>
              <strong>{stats.lost}</strong>
              <span>Lost Items</span>
            </div>
          </Link>
          <Link to="/lost-found" className="stat-card">
            <span className="stat-icon found-icon">🎉</span>
            <div>
              <strong>{stats.found}</strong>
              <span>Found Items</span>
            </div>
          </Link>
          <Link to="/notices" className="stat-card">
            <span className="stat-icon notice-icon">
              <Megaphone size={18} />
            </span>
            <div>
              <strong>{stats.notices}</strong>
              <span>Notices</span>
            </div>
          </Link>
          <Link to="/clubs" className="stat-card">
            <span className="stat-icon club-icon">
              <Users size={18} />
            </span>
            <div>
              <strong>{stats.clubs}</strong>
              <span>Clubs</span>
            </div>
          </Link>
        </div>
      )}

      {/* Recent items */}
      <section className="home-section">
        <div className="section-heading">
          <div>
            <span className="section-label">LOST & FOUND</span>
            <h2>Recently Reported</h2>
          </div>
          <Link to="/lost-found" className="view-all">
            View all <ArrowRight size={13} />
          </Link>
        </div>
        <div className="items-grid">
          {items.map((item) => (
            <div key={item.id} className="home-item-card">
              <div className="item-card-top">
                <span className={`status-badge ${item.status}`}>
                  {item.status}
                </span>
                {item.category && (
                  <span className="category-badge">{item.category}</span>
                )}
              </div>
              <div className="item-placeholder">
                {item.status === "lost" ? "🔍" : "📦"}
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <div className="item-location">
                <MapPin size={12} /> {item.location}
              </div>
              <Link to="/lost-found" className="card-link">
                View details <ArrowUpRight size={13} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Notices + Clubs */}
      <div className="home-bottom-grid">
        <div className="home-panel">
          <div className="section-heading compact">
            <h2>Latest Notices</h2>
            <Link to="/notices" className="view-all">
              View all <ArrowRight size={13} />
            </Link>
          </div>
          <div className="notice-list">
            {notices.map((n) => (
              <div key={n.id} className="notice-row">
                <span className="notice-icon">
                  <Megaphone size={16} />
                </span>
                <div className="notice-content">
                  <div className="notice-title-row">
                    <h3>{n.title}</h3>
                    {n.pinned && <span className="pinned">PINNED</span>}
                  </div>
                  <p>
                    {n.club_or_dept} · {n.posted_at}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="home-panel">
          <div className="section-heading compact">
            <h2>Active Clubs</h2>
            <Link to="/clubs" className="view-all">
              View all <ArrowRight size={13} />
            </Link>
          </div>
          <div className="club-list">
            {clubs.map((c) => (
              <div key={c.id} className="club-row">
                <span className="club-avatar">
                  <Users size={16} />
                </span>
                <div>
                  <h3>{c.name}</h3>
                  <p>{c.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="home-cta">
        <div>
          <span>MISSING SOMETHING?</span>
          <h2>Report it in under a minute</h2>
          <p>
            Our matching system checks it against everything already posted.
          </p>
        </div>
        <Link to="/lost-found" className="cta-button">
          <Search size={15} /> Report Now
        </Link>
      </div>
    </div>
  );
}
