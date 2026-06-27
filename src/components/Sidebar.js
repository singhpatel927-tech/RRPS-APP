import React from "react";

const rooms = [
  { name: "general", icon: "🌐" },
  { name: "dev-team", icon: "💻" },
  { name: "design", icon: "🎨" },
  { name: "marketing", icon: "📣" },
  { name: "random", icon: "🎲" },
];

function Sidebar({ currentRoom, setRoom, user, logout }) {
  var initial = user.name.charAt(0).toUpperCase();

  return (
    <div style={styles.sidebar}>
      <div style={styles.header}>
        <h2 style={styles.appName}>💬 TeamChat</h2>
      </div>

      <div style={styles.profile}>
        <div style={styles.avatar}>{initial}</div>
        <div>
          <p style={styles.userName}>{user.name}</p>
          <p style={styles.status}>🟢 Online</p>
        </div>
      </div>

      <p style={styles.sectionLabel}>CHANNELS</p>

      {rooms.map(function (r) {
        var isActive = currentRoom === r.name;
        return (
          <div
            key={r.name}
            onClick={function () {
              setRoom(r.name);
            }}
            style={{
              padding: "11px 20px",
              cursor: "pointer",
              borderRadius: "8px",
              margin: "2px 8px",
              fontSize: "14px",
              color: "#fff",
              background: isActive
                ? "rgba(255,255,255,0.2)"
                : "transparent",
              fontWeight: isActive ? "700" : "400",
            }}
          >
            {r.icon} &nbsp; #{r.name}
          </div>
        );
      })}

      <button style={styles.logoutBtn} onClick={logout}>
        🚪 Logout
      </button>
    </div>
  );
}

const styles = {
  sidebar: {
    width: "255px",
    background: "#075e54",
    color: "#fff",
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
  },
  header: {
    padding: "18px 16px",
    borderBottom: "1px solid rgba(255,255,255,0.15)",
  },
  appName: { margin: 0, fontSize: "20px" },
  profile: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "14px 16px",
    borderBottom: "1px solid rgba(255,255,255,0.15)",
  },
  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    background: "#25d366",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: "18px",
    flexShrink: 0,
  },
  userName: { margin: 0, fontSize: "14px", fontWeight: "600" },
  status: { margin: 0, fontSize: "11px", opacity: 0.8 },
  sectionLabel: {
    padding: "16px 16px 6px",
    fontSize: "11px",
    letterSpacing: "1.5px",
    opacity: 0.6,
    margin: 0,
  },
  logoutBtn: {
    margin: "auto 12px 16px",
    padding: "10px",
    background: "rgba(220,53,69,0.85)",
    border: "none",
    color: "#fff",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
  },
};

export default Sidebar;
