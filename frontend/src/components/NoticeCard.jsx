import { Megaphone } from "lucide-react";

export default function NoticeCard({ notice }) {
  return (
    <div className={`notice-card ${notice.pinned ? "pinned" : ""}`}>
      <div className="notice-title-row">
        <span
          className="notice-icon"
          style={{
            display: "inline-grid",
            placeItems: "center",
            width: 30,
            height: 30,
            borderRadius: 8,
            marginRight: 8,
          }}
        >
          <Megaphone size={14} />
        </span>
        <h4 style={{ margin: 0 }}>{notice.title}</h4>
        {notice.pinned && <span className="pinned">PINNED</span>}
      </div>
      <p className="muted" style={{ marginTop: 8 }}>
        {notice.club_or_dept} · {notice.posted_at}
      </p>
    </div>
  );
}
