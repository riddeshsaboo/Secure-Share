import React, { useState } from "react";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
  if (!file) return alert("Select file");

  const token = localStorage.getItem("token");

  const formData = new FormData();
  formData.append("file", file);
  formData.append("expiryMinutes", 60);
  formData.append("maxDownloads", 5);

  try {
    const res = await fetch("http://localhost:5000/api/upload", {
      method: "POST",
      headers: {
        Authorization: token,
      },
      body: formData,
    });

    const data = await res.json(); // ✅ now res exists

    console.log("Upload response:", data);

    if (!res.ok) {
      alert(data.message || "Upload failed");
      return;
    }

    setLink(data.shortUrl);
  } catch (err) {
    console.error(err);
    alert("Upload failed ❌");
  }
};


  return (
    <div className="upload-box">
      <h2>Upload File</h2>

      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
        className="m-3"
      />

      <br />

      <button
        onClick={handleUpload}
        disabled={loading}
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded m-3"
      >
        {loading ? "Uploading..." : "Upload"}
      </button>

      {link && (
        <div className="mt-4">
          <p>🔗 Your Link:</p>
          <a href={link} target="_blank" rel="noreferrer">
            {link}
          </a>

          <br />

          <button
            onClick={() => navigator.clipboard.writeText(link)}
            className="mt-2 bg-green-500 text-white px-3 py-1 rounded"
          >
            Copy Link
          </button>
        </div>
      )}
    </div>
  );
}