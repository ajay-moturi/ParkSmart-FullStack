// src/pages/AdminDashboard.jsx
import { useEffect, useState } from "react";
import { getAllSlots, getAllBookings, releaseSlot } from "../api/api";
import Navbar from "../components/Navbar";

export default function AdminDashboard() {
  const [slots, setSlots]       = useState([]);
  const [bookings, setBookings] = useState([]);
  const [tab, setTab]           = useState("slots");
  const [toast, setToast]       = useState({ msg:"", type:"" });

  const fetchData = async () => {
    try {
      const [s, b] = await Promise.all([getAllSlots(), getAllBookings()]);
      setSlots(s.data);
      setBookings(b.data);
    } catch (e) {
      showToast("Failed to load data", "error");
    }
  };

  useEffect(() => { fetchData(); }, []);

  const showToast = (msg, type) => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg:"", type:"" }), 3000);
  };

  const handleRelease = async (slotId, slotCode) => {
    if (!window.confirm(`Release slot ${slotCode}?`)) return;
    try {
      await releaseSlot(slotId);
      showToast(`Slot ${slotCode} released!`, "success");
      fetchData();
    } catch (e) {
      showToast("Release failed!", "error");
    }
  };

  const stats = {
    total:  slots.length,
    avail:  slots.filter(s => s.status === "AVAILABLE").length,
    booked: slots.filter(s => s.status === "BOOKED").length,
    active: bookings.filter(b => b.status === "ACTIVE").length,
  };

  return (
    <div style={S.page}>
      <Navbar />

      <div style={S.content}>
        {/* Header */}
        <div style={S.welcome}>
          <h1 style={S.welcomeTitle}>Admin Dashboard</h1>
          <p style={S.welcomeSub}>Manage all parking slots and bookings</p>
        </div>

        {/* Stats */}
        <div style={S.statsRow}>
          {[
            ["Total Slots",      stats.total,  "#3b82f6"],
            ["Available",        stats.avail,  "#22c55e"],
            ["Booked",           stats.booked, "#ef4444"],
            ["Active Bookings",  stats.active, "#f5c518"],
          ].map(([label, val, color]) => (
            <div key={label} style={S.stat}>
              <div style={{ ...S.statNum, color }}>{val}</div>
              <div style={S.statLabel}>{label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={S.tabs}>
          <button
            style={{ ...S.tabBtn, ...(tab==="slots" ? S.tabActive : {}) }}
            onClick={() => setTab("slots")}
          >
            🅿 Slot Overview
          </button>
          <button
            style={{ ...S.tabBtn, ...(tab==="bookings" ? S.tabActive : {}) }}
            onClick={() => setTab("bookings")}
          >
            📋 All Bookings
          </button>
        </div>

        {/* Slot Overview Tab */}
        {tab === "slots" && (
          <div style={S.tableWrap}>
            <table style={S.table}>
              <thead>
                <tr>
                  {["Slot Code","Zone","Type","Status","Action"].map(h => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {slots.map(slot => (
                  <tr key={slot.id} style={S.tr}>
                    <td style={{ ...S.td, fontFamily:"monospace", color:"#f5c518", fontWeight:700 }}>
                      {slot.slotCode}
                    </td>
                    <td style={S.td}>Zone {slot.zone}</td>
                    <td style={S.td}>
                      {slot.slotType === "TW" ? "🛵 Two-Wheeler" : "🚗 Four-Wheeler"}
                    </td>
                    <td style={S.td}>
                      <span style={{
                        ...S.pill,
                        ...(slot.status === "AVAILABLE" ? S.pillGreen : S.pillRed)
                      }}>
                        {slot.status}
                      </span>
                    </td>
                    <td style={S.td}>
                      {slot.status === "BOOKED" ? (
                        <button
                          style={S.releaseBtn}
                          onClick={() => handleRelease(slot.id, slot.slotCode)}
                        >
                          Release
                        </button>
                      ) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* All Bookings Tab */}
        {tab === "bookings" && (
          <div style={S.tableWrap}>
            <table style={S.table}>
              <thead>
                <tr>
                  {["#","Slot","Zone","Type","Booked By","Vehicle No","Date","Duration","Status"].map(h => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ ...S.td, textAlign:"center", color:"#64748b" }}>
                      No bookings yet
                    </td>
                  </tr>
                ) : (
                  bookings.map((b, i) => (
                    <tr key={b.id} style={S.tr}>
                      <td style={{ ...S.td, color:"#64748b" }}>{i + 1}</td>
                      <td style={{ ...S.td, fontFamily:"monospace", color:"#f5c518", fontWeight:700 }}>
                        {b.slotCode}
                      </td>
                      <td style={S.td}>Zone {b.zone}</td>
                      <td style={S.td}>{b.slotType === "TW" ? "🛵" : "🚗"}</td>
                      <td style={S.td}>{b.userName}</td>
                      <td style={{ ...S.td, fontFamily:"monospace", fontSize:12 }}>
                        {b.vehicleNumber}
                      </td>
                      <td style={S.td}>{b.bookingDate}</td>
                      <td style={S.td}>{b.duration?.replace(/_/g," ")}</td>
                      <td style={S.td}>
                        <span style={{
                          ...S.pill,
                          ...(b.status === "ACTIVE" ? S.pillGreen : S.pillGray)
                        }}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast.msg && (
        <div style={{
          ...S.toast,
          background: toast.type === "success" ? "#22c55e" : "#ef4444"
        }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

const S = {
  page:        { background:"#0f1117", minHeight:"100vh", color:"#f1f5f9", fontFamily:"sans-serif" },
  content:     { padding:"24px" },
  welcome:     { marginBottom:20 },
  welcomeTitle:{ fontSize:22, fontWeight:700, color:"#f1f5f9", margin:"0 0 4px" },
  welcomeSub:  { fontSize:13, color:"#64748b" },
  statsRow:    { display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:20 },
  stat:        { background:"#1a1d26", border:"1px solid #2d3148", borderRadius:12, padding:"14px 10px", textAlign:"center" },
  statNum:     { fontFamily:"monospace", fontSize:22, fontWeight:700, marginBottom:2 },
  statLabel:   { fontSize:11, color:"#64748b", textTransform:"uppercase" },
  tabs:        { display:"flex", gap:8, marginBottom:16 },
  tabBtn:      { fontSize:13, padding:"8px 20px", borderRadius:8, border:"1px solid #2d3148", background:"transparent", color:"#64748b", cursor:"pointer" },
  tabActive:   { background:"#22263a", color:"#f1f5f9", borderColor:"#f5c518" },
  tableWrap:   { overflowX:"auto", background:"#1a1d26", border:"1px solid #2d3148", borderRadius:12, padding:16 },
  table:       { width:"100%", borderCollapse:"collapse", fontSize:13 },
  th:          { fontFamily:"monospace", fontSize:11, color:"#64748b", textAlign:"left", padding:"8px 12px", borderBottom:"1px solid #2d3148", textTransform:"uppercase", letterSpacing:"0.04em" },
  td:          { padding:"10px 12px", borderBottom:"1px solid rgba(45,49,72,0.5)", color:"#f1f5f9" },
  tr:          { transition:"background 0.15s" },
  pill:        { fontSize:11, padding:"2px 10px", borderRadius:20, fontWeight:600 },
  pillGreen:   { background:"rgba(34,197,94,0.15)", color:"#22c55e" },
  pillRed:     { background:"rgba(239,68,68,0.15)", color:"#ef4444" },
  pillGray:    { background:"rgba(100,116,139,0.15)", color:"#64748b" },
  releaseBtn:  { fontSize:11, padding:"3px 12px", borderRadius:6, border:"none", background:"rgba(239,68,68,0.15)", color:"#ef4444", cursor:"pointer", fontWeight:600 },
  toast:       { position:"fixed", bottom:24, left:"50%", transform:"translateX(-50%)", color:"#fff", borderRadius:10, padding:"10px 24px", fontSize:13, fontWeight:600, zIndex:200, whiteSpace:"nowrap" },
};