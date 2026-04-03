import React, { useState } from "react";
import { UploadCloud, Link as LinkIcon, Copy, ArrowLeft } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleUpload = async () => {
    if (!file) return toast.error("Please select a file first");

    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("expiryMinutes", 60);
    formData.append("maxDownloads", 5);

    setLoading(true);
    try {
      const res = await fetch(`/api/upload`, {
        method: "POST",
        headers: {
          ...(token ? { Authorization: token } : {}),
        },
        body: formData,
      });

      const data = await res.json();
      
      if (!res.ok) {
        toast.error(data.message || "Upload failed");
        setLoading(false);
        return;
      }

      setLink(data.shortUrl);
      toast.success("File uploaded successfully! 🚀");
    } catch (err) {
      console.error(err);
      toast.error("Network Error: Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(link);
    toast.success("Link copied to clipboard!");
  };

  return (
    <div className="glass-panel" style={{ maxWidth: "600px", margin: "0 auto", padding: "40px" }}>
      <button className="btn-secondary" style={{ marginBottom: "24px" }} onClick={() => navigate("/")}>
        <ArrowLeft size={18} /> Back
      </button>

      <h2 style={{ marginBottom: "8px", marginTop: 0 }}>Secure Upload</h2>
      <p style={{ color: "var(--text-muted)", marginBottom: "32px" }}>
        Upload your file securely. Files are encrypted in transit and at rest.
      </p>

      {!link ? (
        <>
          <label className={`file-upload-area ${file ? 'has-file' : ''}`} style={{ display: "block", marginBottom: "24px" }}>
            <UploadCloud size={48} color={file ? "var(--accent-green)" : "var(--accent-blue)"} style={{ marginBottom: "16px" }} />
            <p style={{ fontSize: "1.1rem", fontWeight: 500 }}>
              {file ? file.name : "Click to select or drag and drop a file"}
            </p>
            {file && (
               <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginTop: "8px" }}>
                 {(file.size / (1024 * 1024)).toFixed(2)} MB
               </p>
            )}
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
            />
          </label>

          <button 
            className="btn-primary" 
            onClick={handleUpload} 
            disabled={loading || !file}
            style={{ width: "100%", justifyContent: "center", padding: "14px" }}
          >
            {loading ? "Uploading securely..." : "Upload File"}
          </button>
        </>
      ) : (
        <div className="glass-card" style={{ textAlign: "center", border: "1px solid var(--accent-green)" }}>
          <div style={{ padding: "16px", borderRadius: "50%", background: "rgba(16, 185, 129, 0.1)", display: "inline-block", marginBottom: "16px" }}>
            <LinkIcon size={32} color="var(--accent-green)" />
          </div>
          <h3 style={{ margin: "0 0 16px 0", color: "var(--accent-green)" }}>Ready to Share!</h3>
          
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "24px" }}>
            <div style={{ background: "white", padding: "16px", borderRadius: "12px", display: "inline-block" }}>
              <QRCodeSVG value={link} size={160} />
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <input 
              type="text" 
              readOnly 
              value={link} 
              className="input-field" 
              style={{ marginBottom: 0, background: "rgba(0,0,0,0.3)" }} 
            />
            <button className="btn-primary" onClick={copyToClipboard} style={{ padding: "12px" }}>
              <Copy size={18} />
            </button>
          </div>
          <p style={{ marginTop: "16px", fontSize: "0.9rem", color: "var(--text-muted)" }}>
            This link will expire in 60 minutes or after 5 downloads.
          </p>
          <button 
             className="btn-secondary" 
             onClick={() => { setLink(""); setFile(null); }}
             style={{ marginTop: "24px", width: "100%", justifyContent: "center" }}
           >
            Upload Another File
          </button>
        </div>
      )}
    </div>
  );
}