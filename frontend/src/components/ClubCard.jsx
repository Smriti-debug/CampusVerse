import { Users } from "lucide-react";

export default function ClubCard({ club }) {
  return (
    <div className="item-card">
      <div className="club-avatar" style={{ marginBottom: 12 }}>
        <Users size={18} />
      </div>
      <h4>{club.name}</h4>
      <p>{club.description}</p>
    </div>
  );
}
