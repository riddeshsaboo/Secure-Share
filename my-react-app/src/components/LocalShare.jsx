import React, { useState } from "react";

export default function LocalShare() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  const handleSend = () => {
    if (!file) return alert("Select file");
    setMessage("📤 File sent successfully (dummy)");
  };

  const handleReceive = () => {
    setMessage("📥 Waiting for file... (dummy)");
  };

  return (
    <div className="local-box">
      <h2><strong>Local Sharing</strong></h2>

      <input type="file" onChange={(e) => setFile(e.target.files[0])} />

      <div>
        <button onClick={handleSend} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded m-3">Send</button>
        <button onClick={handleReceive} className="bg-red-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded m-3">Receive</button>
      </div>

      {message && <p>{message}</p>}
    </div>
  );
}