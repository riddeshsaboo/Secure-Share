import React, { useState } from "react";

export default function Auth({ setIsLoggedIn, setActive }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async () => {
    try {
      const url = isLogin
        ? "http://localhost:5000/api/login"
        : "http://localhost:5000/api/register";

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      console.log("Response:", data); // 🔍 DEBUG

      if (!res.ok) {
        alert(data.message);
        return;
      }

      if (isLogin) {
        // ✅ FIXED
        localStorage.setItem("token", data.token);

        console.log("Saved token:", data.token);

        setIsLoggedIn(true);
        setActive(null);
        alert("Login successful ✅");
      } else {
        alert("Account created ✅ Please login");
        setIsLogin(true);
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  };

  return (
    <div className="auth-box">
      <h2>{isLogin ? "Login" : "Sign Up"}</h2>

      <input
        type="email"
        placeholder="Email"
        className="m-3"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <br />

      <input
        type="password"
        placeholder="Password"
        className="m-3"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <br />

      <button
        onClick={handleSubmit}
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded m-3"
      >
        {isLogin ? "Login" : "Sign Up"}
      </button>

      <p onClick={() => setIsLogin(!isLogin)}>
        {isLogin ? "Create account" : "Already have account?"}
      </p>
    </div>
  );
}