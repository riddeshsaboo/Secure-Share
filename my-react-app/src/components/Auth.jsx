import React, { useState } from "react";
import { Lock, Mail, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function Auth({ setIsLoggedIn }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error("Please fill all fields");

    setLoading(true);
    const endpoint = isLogin ? "/api/login" : "/api/register";
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        toast.error(data.message || "Authentication failed");
        setLoading(false);
        return;
      }

      if (isLogin) {
        localStorage.setItem("token", data.token);
        setIsLoggedIn(true);
        toast.success("Welcome back!");
        navigate("/drive");
      } else {
        toast.success("Registered successfully! You can now login.");
        setIsLogin(true);
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ maxWidth: "450px", margin: "40px auto", padding: "40px" }}>
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <h2 style={{ margin: "0 0 8px 0", fontSize: "2rem" }}>
          {isLogin ? "Welcome Back" : "Create Account"}
        </h2>
        <p style={{ color: "var(--text-muted)", margin: 0 }}>
          {isLogin ? "Sign in to access your Secure Drive" : "Sign up and start sharing securely"}
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div style={{ position: "relative" }}>
          <Mail size={18} color="var(--text-muted)" style={{ position: "absolute", left: "14px", top: "14px" }} />
          <input
            type="email"
            placeholder="Email address"
            className="input-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ paddingLeft: "42px", marginBottom: 0 }}
          />
        </div>

        <div style={{ position: "relative" }}>
          <Lock size={18} color="var(--text-muted)" style={{ position: "absolute", left: "14px", top: "14px" }} />
          <input
            type="password"
            placeholder="Password"
            className="input-field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ paddingLeft: "42px", marginBottom: 0 }}
          />
        </div>

        <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", justifyContent: "center", padding: "14px", marginTop: "8px" }}>
          {loading ? "Processing..." : (isLogin ? "Sign In" : "Sign Up")}
          {!loading && <ArrowRight size={18} />}
        </button>
      </form>

      <div style={{ marginTop: "24px", textAlign: "center", color: "var(--text-muted)" }}>
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <span 
          onClick={() => setIsLogin(!isLogin)} 
          style={{ color: "var(--accent-blue)", cursor: "pointer", fontWeight: 500 }}
        >
          {isLogin ? "Sign up" : "Sign in"}
        </span>
      </div>
    </div>
  );
}