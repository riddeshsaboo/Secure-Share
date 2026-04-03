import React, { useState, useEffect } from "react";
import { File, Download, Calendar, ArrowLeft, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function Drive() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(`/api/myfiles`, {
        headers: { Authorization: token },
      });

      if (res.status === 403 || res.status === 401) {
        toast.error("Session expired. Please log in again.");
        localStorage.removeItem("token");
        navigate("/auth");
        return;
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setFiles(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load your files");
    } finally {
      setLoading(false);
    }
  };

  const downloadFile = (shortCode) => {
    // We just hit the relative path since Vite proxies /f/
    window.open(`/f/${shortCode}`, "_blank");
  };

  const deleteFile = async (id) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    
    try {
      const res = await fetch(`/api/files/${id}`, {
        method: "DELETE",
        headers: { Authorization: token },
      });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("File deleted successfully");
      setFiles(files.filter(f => f.id !== id));
    } catch (err) {
      toast.error("Failed to delete file");
    }
  };

  return (
    <div className="glass-panel" style={{ padding: "40px", minHeight: "60vh" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <button className="btn-secondary" onClick={() => navigate("/")} style={{ padding: "8px 12px" }}>
            <ArrowLeft size={18} />
          </button>
          <h2 style={{ margin: 0 }}>My Secure Drive</h2>
        </div>
        <button className="btn-primary" onClick={() => navigate("/upload")}>Upload New</button>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
          Loading your files...
        </div>
      ) : files.length === 0 ? (
        <div className="glass-card" style={{ textAlign: "center", padding: "60px", background: "rgba(255,255,255,0.02)" }}>
          <File size={48} color="var(--text-muted)" style={{ marginBottom: "16px" }} />
          <h3>Your Drive is Empty</h3>
          <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>Start securely storing files in your drive today.</p>
          <button className="btn-primary" onClick={() => navigate("/upload")}>Upload File</button>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "16px" }}>
          {files.map((file) => (
            <div key={file.id} className="glass-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div style={{ padding: "12px", background: "rgba(59, 130, 246, 0.1)", borderRadius: "8px" }}>
                  <File size={24} color="var(--accent-blue)" />
                </div>
                <div>
                  <h4 style={{ margin: "0 0 4px 0", fontSize: "1.1rem" }}>{file.original_filename}</h4>
                  <div style={{ display: "flex", gap: "16px", fontSize: "0.85rem", color: "var(--text-muted)", alignItems: "center" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <Calendar size={14} /> 
                      Expires: {new Date(file.expiry_time).toLocaleDateString()}
                    </span>
                    <span>Downloads: {file.download_count} / {file.max_download_limit}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "8px" }}>
                <button 
                  className="btn-secondary" 
                  onClick={() => downloadFile(file.short_code)}
                  title="Download"
                >
                  <Download size={18} />
                  <span className="hidden sm:inline">Download</span>
                </button>
                <button 
                  className="btn-secondary" 
                  style={{ color: "var(--danger-color, #ef4444)", borderColor: "rgba(239, 68, 68, 0.2)" }}
                  onClick={() => deleteFile(file.id)}
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}