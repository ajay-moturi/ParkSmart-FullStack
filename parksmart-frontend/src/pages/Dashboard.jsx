// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import { getAllSlots, bookSlot, cancelBooking, getMyBookings } from "../api/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

export default function Dashboard() {
  const { user } = useAuth();
  const [slots, setSlots]           = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [modal, setModal]           = useState(null);
  const [filter, setFilter]         = useState("all");
  const [form, setForm]             = useState({ vehicleNumber:"", bookingDate:"", duration:"FULL_DAY" });
  const [toast, setToast]           = useState({ msg:"", type:"" });
  const [loading, setLoading]       = useState(false);

  const fetchData = async () => {
    try {
      const [s, b] = await Promise.all([getAllSlots(), getMyBookings()]);
      setSlots(s.data);
      setMyBookings(b.data);
    } catch (e) {
      showToast("Failed to load data", "error");
    }
  };

  useEffect(() => { fetchData(); }, []);

  const showToast = (msg, type) => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg:"", type:"" }), 3000);
  };

  const handleBook = async () => {
    if (!form.vehicleNumber || !form.bookingDate) {
      showToast("Please fill all fields!", "error");
      return;
    }
    setLoading(true);
    try {
      await bookSlot({
        slotId: modal.id,
        vehicleNumber: form.vehicleNumber,
        bookingDate: form.bookingDate,
        duration: form.duration,
      });
      showToast(`Slot ${modal.slotCode} booked successfully!`, "success");
      setModal(null);
      setForm({ vehicleNumber:"", bookingDate:"", duration:"FULL_DAY" });
      fetchData();
    } catch (e) {
      showToast(e.response?.data?.message || "Booking failed!", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId, slotCode) => {
    if (!window.confirm(`Cancel booking for slot ${slotCode}?`)) return;
    try {
      await cancelBooking(bookingId);
      showToast("Booking cancelled!", "success");
      fetchData();
    } catch (e) {
      showToast("Cancel failed!", "error");
    }
  };

  const myBookingForSlot = (slotCode) =>
    myBookings.find(b => b.slotCode === slotCode && b.status === "ACTIVE");

  const filteredSlots = slots.filter(s => {
    if (filter === "available") return s.status === "AVAILABLE";
    if (filter === "2W") return s.slotType === "TW";
    if (filter === "4W") return s.slotType === "FW";
    return true;
  });

  const zoneA = filteredSlots.filter(s => s.zone === "A");
  const zoneB = filteredSlots.filter(s => s.zone === "B");

  const stats = {
    total:  slots.length,
    avail:  slots.filter(s => s.status === "AVAILABLE").length,
    booked: slots.filter(s => s.status === "BOOKED").length,
    mine:   myBookings.filter(b => b.status === "ACTIVE").length,
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div style={S.page}>
      <Navbar />

      <div style={S.content}>
        {/* Welcome */}
        <div style={S.welcome}>
          <h1 style={S.welcomeTitle}>Welcome, {user?.name}!</h1>
          <p style={S.welcomeSub}>Book your parking slot below</p>
        </div>

        {/* Stats */}
        <div style={S.statsRow}>
          {[
            ["Total Slots",  stats.total,  "#3b82f6"],
            ["Available",    stats.avail,  "#22c55e"],
            ["Booked",       stats.booked, "#ef4444"],
            ["My Bookings",  stats.mine,   "#f5c518"],
          ].map(([label, val, color]) => (
            <div key={label} style={S.stat}>
              <div style={{ ...S.statNum, color }}>{val}</div>
              <div style={S.statLabel}>{label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={S.filterRow}>
          {[
            ["all",       "All Slots"],
            ["available", "Available"],
            ["2W",        "2-Wheeler"],
            ["4W",        "4-Wheeler"],
          ].map(([key, label]) => (
            <button
              key={key}
              style={{ ...S.filterBtn, ...(filter === key ? S.filterActive : {}) }}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div style={S.legend}>
          {[["#22c55e","Available"],["#ef4444","Booked"],["#f5c518","Your Slot"]].map(([c,l])=>(
            <div key={l} style={S.legendItem}>
              <div style={{ ...S.dot, background:c }}></div>{l}
            </div>
          ))}
        </div>

        {/* Zone A */}
        <div style={S.zoneLabel}>Zone A — Two Wheelers 🛵</div>
        <div style={S.grid}>
          {zoneA.map(slot => {
            const mine = myBookingForSlot(slot.slotCode);
            const isBooked = slot.status === "BOOKED";
            return (
              <div
                key={slot.id}
                style={{
                  ...S.slot,
                  ...(mine ? S.slotMine : isBooked ? S.slotBooked : S.slotFree),
                }}
                onClick={() => {
                  if (mine) handleCancel(mine.id, slot.slotCode);
                  else if (!isBooked) setModal(slot);
                }}
              >
                {mine && <span style={S.mineBadge}>MINE</span>}
                <div style={S.slotIcon}>🛵</div>
                <div style={{ ...S.slotCode, color: mine?"#f5c518":isBooked?"#ef4444":"#22c55e" }}>
                  {slot.slotCode}
                </div>
                <div style={S.slotSub}>
                  {isBooked ? (mine ? "Click to cancel" : "Occupied") : "Available"}
                </div>
              </div>
            );
          })}
        </div>

        <div style={S.road}></div>

        {/* Zone B */}
        <div style={S.zoneLabel}>Zone B — Four Wheelers 🚗</div>
        <div style={S.grid}>
          {zoneB.map(slot => {
            const mine = myBookingForSlot(slot.slotCode);
            const isBooked = slot.status === "BOOKED";
            return (
              <div
                key={slot.id}
                style={{
                  ...S.slot,
                  ...(mine ? S.slotMine : isBooked ? S.slotBooked : S.slotFree),
                }}
                onClick={() => {
                  if (mine) handleCancel(mine.id, slot.slotCode);
                  else if (!isBooked) setModal(slot);
                }}
              >
                {mine && <span style={S.mineBadge}>MINE</span>}
                <div style={S.slotIcon}>🚗</div>
                <div style={{ ...S.slotCode, color: mine?"#f5c518":isBooked?"#ef4444":"#22c55e" }}>
                  {slot.slotCode}
                </div>
                <div style={S.slotSub}>
                  {isBooked ? (mine ? "Click to cancel" : "Occupied") : "Available"}
                </div>
              </div>
            );
          })}
        </div>

        {/* My Bookings Table */}
        {myBookings.filter(b => b.status === "ACTIVE").length > 0 && (
          <div style={S.myBookings}>
            <h3 style={S.sectionTitle}>My Active Bookings</h3>
            <table style={S.table}>
              <thead>
                <tr>
                  {["Slot","Zone","Type","Vehicle","Date","Duration","Action"].map(h => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {myBookings.filter(b => b.status === "ACTIVE").map(b => (
                  <tr key={b.id}>
                    <td style={S.td}>{b.slotCode}</td>
                    <td style={S.td}>Zone {b.zone}</td>
                    <td style={S.td}>{b.slotType === "TW" ? "🛵 2W" : "🚗 4W"}</td>
                    <td style={S.td}>{b.vehicleNumber}</td>
                    <td style={S.td}>{b.bookingDate}</td>
                    <td style={S.td}>{b.duration?.replace("_"," ")}</td>
                    <td style={S.td}>
                      <button
                        style={S.cancelBtn}
                        onClick={() => handleCancel(b.id, b.slotCode)}
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {modal && (
        <div style={S.overlay}>
          <div style={S.modal}>
            <h3 style={S.modalTitle}>Book Slot {modal.slotCode}</h3>
            <p style={S.modalSub}>
              {modal.slotType === "TW" ? "🛵 Two-Wheeler" : "🚗 Four-Wheeler"} · Zone {modal.zone}
            </p>
            <div style={S.formGroup}>
              <label style={S.label}>Vehicle Number</label>
              <input
                style={S.input}
                placeholder="e.g. TS09AB1234"
                value={form.vehicleNumber}
                onChange={e => setForm({ ...form, vehicleNumber: e.target.value })}
              />
            </div>
            <div style={S.formGroup}>
              <label style={S.label}>Booking Date</label>
              <input
                style={S.input}
                type="date"
                min={today}
                value={form.bookingDate}
                onChange={e => setForm({ ...form, bookingDate: e.target.value })}
              />
            </div>
            <div style={S.formGroup}>
              <label style={S.label}>Duration</label>
              <select
                style={S.input}
                value={form.duration}
                onChange={e => setForm({ ...form, duration: e.target.value })}
              >
                <option value="ONE_HOUR">1 Hour</option>
                <option value="HALF_DAY">Half Day</option>
                <option value="FULL_DAY">Full Day</option>
              </select>
            </div>
            <div style={{ display:"flex", gap:10, marginTop:16 }}>
              <button style={S.btnCancel} onClick={() => setModal(null)}>Cancel</button>
              <button style={S.btnConfirm} onClick={handleBook} disabled={loading}>
                {loading ? "Booking..." : "✓ Confirm Booking"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast.msg && (
        <div style={{ ...S.toast, background: toast.type === "success" ? "#22c55e" : "#ef4444" }}>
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
  filterRow:   { display:"flex", gap:8, marginBottom:14, flexWrap:"wrap" },
  filterBtn:   { fontSize:12, padding:"6px 16px", borderRadius:20, border:"1px solid #2d3148", background:"transparent", color:"#64748b", cursor:"pointer" },
  filterActive:{ background:"#22263a", color:"#f1f5f9", borderColor:"#f5c518" },
  legend:      { display:"flex", gap:16, marginBottom:14, flexWrap:"wrap" },
  legendItem:  { display:"flex", alignItems:"center", gap:6, fontSize:12, color:"#64748b" },
  dot:         { width:10, height:10, borderRadius:3 },
  zoneLabel:   { fontFamily:"monospace", fontSize:11, color:"#64748b", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:10 },
  grid:        { display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:8, marginBottom:10 },
  slot:        { borderRadius:10, padding:"12px 8px", cursor:"pointer", border:"1.5px solid transparent", textAlign:"center", position:"relative", transition:"all 0.2s" },
  slotFree:    { background:"#1a1d26", borderColor:"#2d3148" },
  slotBooked:  { background:"rgba(239,68,68,0.08)", borderColor:"rgba(239,68,68,0.3)", cursor:"default" },
  slotMine:    { background:"rgba(245,197,24,0.1)", borderColor:"#f5c518" },
  mineBadge:   { position:"absolute", top:4, right:4, background:"#f5c518", color:"#0f1117", fontSize:8, padding:"1px 5px", borderRadius:4, fontWeight:700 },
  slotIcon:    { fontSize:18, marginBottom:4 },
  slotCode:    { fontFamily:"monospace", fontSize:13, fontWeight:700, marginBottom:2 },
  slotSub:     { fontSize:10, color:"#64748b" },
  road:        { height:16, margin:"10px 0", background:"repeating-linear-gradient(90deg,#2d3148 0,#2d3148 18px,transparent 18px,transparent 36px)", borderRadius:4, opacity:0.4 },
  myBookings:  { marginTop:24, background:"#1a1d26", border:"1px solid #2d3148", borderRadius:12, padding:16 },
  sectionTitle:{ fontSize:15, fontWeight:600, color:"#f1f5f9", margin:"0 0 14px" },
  table:       { width:"100%", borderCollapse:"collapse", fontSize:13 },
  th:          { fontFamily:"monospace", fontSize:11, color:"#64748b", textAlign:"left", padding:"8px 10px", borderBottom:"1px solid #2d3148", textTransform:"uppercase" },
  td:          { padding:"10px 10px", borderBottom:"1px solid rgba(45,49,72,0.5)", color:"#f1f5f9" },
  cancelBtn:   { fontSize:11, padding:"3px 10px", borderRadius:6, border:"none", background:"rgba(239,68,68,0.15)", color:"#ef4444", cursor:"pointer", fontWeight:600 },
  overlay:     { position:"fixed", inset:0, background:"rgba(0,0,0,0.75)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:100 },
  modal:       { background:"#1a1d26", border:"1px solid #2d3148", borderRadius:16, padding:24, width:360, maxWidth:"90vw" },
  modalTitle:  { fontFamily:"monospace", fontSize:16, color:"#f5c518", margin:"0 0 4px" },
  modalSub:    { color:"#64748b", fontSize:13, margin:"0 0 18px" },
  formGroup:   { marginBottom:14 },
  label:       { display:"block", fontSize:12, color:"#64748b", marginBottom:5, textTransform:"uppercase", letterSpacing:"0.04em" },
  input:       { width:"100%", padding:"9px 12px", borderRadius:8, border:"1px solid #2d3148", background:"#0f1117", color:"#f1f5f9", fontSize:13, boxSizing:"border-box", outline:"none" },
  btnCancel:   { flex:1, padding:"10px", borderRadius:8, border:"1px solid #2d3148", background:"transparent", color:"#f1f5f9", cursor:"pointer", fontSize:14 },
  btnConfirm:  { flex:2, padding:"10px", borderRadius:8, border:"none", background:"#f5c518", color:"#0f1117", fontWeight:700, cursor:"pointer", fontSize:14 },
  toast:       { position:"fixed", bottom:24, left:"50%", transform:"translateX(-50%)", color:"#fff", borderRadius:10, padding:"10px 24px", fontSize:13, fontWeight:600, zIndex:200, whiteSpace:"nowrap" },
};