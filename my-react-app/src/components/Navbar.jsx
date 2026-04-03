import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, User, LogOut } from "lucide-react";
import toast from "react-hot-toast";

export const Navbar = ({ isLoggedIn, setIsLoggedIn }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    toast.success("Successfully logged out");
    navigate("/");
  };

  return (
    <nav style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "20px 40px",
      background: "rgba(15, 23, 42, 0.8)",
      backdropFilter: "blur(12px)",
      borderBottom: "1px solid var(--card-border)",
      position: "sticky",
      top: 0,
      zIndex: 100
    }}>
      <Link to="/" style={{ textDecoration: "none", color: "white", display: "flex", alignItems: "center", gap: "10px" }}>
        <Shield size={28} color="var(--accent-blue)" />
        <h2 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 700 }}>SecureShare</h2>
      </Link>

      <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
        {isLoggedIn ? (
          <button className="btn-secondary" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        ) : (
          <button className="btn-primary" onClick={() => navigate("/auth")}>
            <User size={18} />
            Login
          </button>
        )}
      </div>
    </nav>
  );
};