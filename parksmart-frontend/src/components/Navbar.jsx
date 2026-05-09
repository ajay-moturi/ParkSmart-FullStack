// src/components/Navbar.jsx
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div style={S.nav}>
      <div style={S.logo}>🅿 ParkSmart</div>
      <div style={S.right}>
        <span style={S.roleBadge}>
          {user?.role === "ADMIN" ? "🔧 Admin" : "👤 User"}
        </span>
        <span style={S.name}>{user?.name}</span>
        <button style={S.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}

const S = {
  nav:       { display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 24px", background:"#1a1d26", borderBottom:"1px solid #2d3148" },
  logo:      { fontFamily:"monospace", fontSize:20, fontWeight:700, color:"#f5c518" },
  right:     { display:"flex", alignItems:"center", gap:14 },
  roleBadge: { fontSize:12, padding:"3px 10px", borderRadius:20, background:"rgba(245,197,24,0.15)", color:"#f5c518", fontWeight:600 },
  name:      { fontSize:13, color:"#94a3b8" },
  logoutBtn: { fontSize:13, padding:"6px 16px", borderRadius:8, border:"1px solid #2d3148", background:"transparent", color:"#f1f5f9", cursor:"pointer" },
};