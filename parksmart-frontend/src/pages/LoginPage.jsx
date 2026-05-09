// src/pages/LoginPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import parkBg from "../assets/parksmartbg.svg"; // ← ADD THIS LINE

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      if (isRegister) {
        await register(form.name, form.email, form.password);
        setSuccess("Registered successfully! Please login.");
        setIsRegister(false);
        setForm({ name: "", email: "", password: "" });
      } else {
        const role = await login(form.email, form.password);
        navigate(role === "ADMIN" ? "/admin" : "/dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ ...S.page, backgroundImage: `url(${parkBg})` }}> {/* ← CHANGED */}
      <div style={S.card}>

        {/* Logo */}
        <div style={S.logoWrap}>
          <div style={S.logoIcon}>🅿</div>
          <div>
            <div style={S.logoText}>ParkSmart</div>
            <div style={S.logoSub}>Parking Slot Booking System</div>
          </div>
        </div>

        {/* Title */}
        <h2 style={S.title}>
          {isRegister ? "Create Account" : "Welcome Back"}
        </h2>
        <p style={S.subtitle}>
          {isRegister ? "Fill in your details to register" : "Sign in to book your parking slot"}
        </p>

        {/* Error / Success */}
        {error   && <div style={S.error}>{error}</div>}
        {success && <div style={S.successMsg}>{success}</div>}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div style={S.formGroup}>
              <label style={S.label}>Full Name</label>
              <input
                style={S.input}
                placeholder="Enter your name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
          )}
          <div style={S.formGroup}>
            <label style={S.label}>Email</label>
            <input
              style={S.input}
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div style={S.formGroup}>
            <label style={S.label}>Password</label>
            <input
              style={S.input}
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <button style={S.btn} disabled={loading}>
            {loading ? "Please wait..." : isRegister ? "Register" : "Login"}
          </button>
        </form>

        {/* Toggle */}
        <p style={S.toggle}>
          {isRegister ? "Already have an account? " : "New here? "}
          <span
            style={S.link}
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
              setSuccess("");
            }}
          >
            {isRegister ? "Login" : "Register"}
          </span>
        </p>
      </div>
    </div>
  );
}

const S = {
  // ↓ CHANGED: background image + cover sizing
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundColor: "#0f1a2e",
  },
  // ↓ CHANGED: glass effect card
  card: {
    background: "rgba(10, 15, 40, 0.78)",
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    border: "1px solid rgba(162, 155, 254, 0.4)",
    borderRadius: 16,
    padding: "36px 32px",
    width: 400,
    maxWidth: "100%",
    boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
  },
  logoWrap:   { display:"flex", alignItems:"center", gap:12, marginBottom:24 },
  logoIcon:   { fontSize:36 },
  // ↓ CHANGED: white text for dark background
  logoText:   { fontSize:20, fontWeight:700, color:"#a29bfe" },
  logoSub:    { fontSize:12, color:"rgba(255,255,255,0.5)" },
  title:      { fontSize:22, fontWeight:700, color:"#ffffff", margin:"0 0 4px" },
  subtitle:   { fontSize:13, color:"rgba(255,255,255,0.6)", margin:"0 0 24px" },
  formGroup:  { marginBottom:16 },
  label:      { display:"block", fontSize:13, fontWeight:600, color:"rgba(255,255,255,0.85)", marginBottom:6 },
  input:      { width:"100%", padding:"10px 14px", borderRadius:8, border:"1.5px solid rgba(162,155,254,0.3)", fontSize:14, outline:"none", boxSizing:"border-box", background:"rgba(255,255,255,0.07)", color:"#ffffff" },
  btn:        { width:"100%", padding:"12px", borderRadius:8, border:"none", background:"#a29bfe", color:"#ffffff", fontWeight:700, fontSize:15, cursor:"pointer", marginTop:8 },
  error:      { background:"rgba(220,38,38,0.2)", border:"1px solid rgba(220,38,38,0.5)", color:"#ff9999", borderRadius:8, padding:"10px 14px", fontSize:13, marginBottom:16 },
  successMsg: { background:"rgba(22,163,74,0.2)", border:"1px solid rgba(22,163,74,0.5)", color:"#86efac", borderRadius:8, padding:"10px 14px", fontSize:13, marginBottom:16 },
  toggle:     { fontSize:13, color:"rgba(255,255,255,0.5)", textAlign:"center", marginTop:20 },
  link:       { color:"#a29bfe", cursor:"pointer", fontWeight:700 },
};