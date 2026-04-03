import React, { useState, useEffect, useRef } from "react";
import { Copy, Wifi, ArrowLeft, UploadCloud, Download, File, RefreshCw, Trash2, MessageSquare, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function LocalShare() {
  const [localIp, setLocalIp] = useState("");
  const [localFiles, setLocalFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [nickname, setNickname] = useState("");
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLocalIp = async () => {
      try {
        const res = await fetch(`/api/local-ip`);
        const data = await res.json();
        const frontendPort = window.location.port || "5173";
        setLocalIp(`${data.localIp}:${frontendPort}`);
      } catch (err) {
        console.error("Failed to fetch local IP:", err);
        setLocalIp("Could not detect local network");
      }
    };
    fetchLocalIp();
    fetchLocalFiles();
    fetchChats();
    
    // Poll for new files and messages nicely
    const intervalId = setInterval(fetchLocalFiles, 5000);
    const chatIntervalId = setInterval(fetchChats, 3000);
    return () => {
      clearInterval(intervalId);
      clearInterval(chatIntervalId);
    };
  }, []);

  const fetchChats = async () => {
    try {
      const res = await fetch("/api/local-chat");
      const data = await res.json();
      if(res.ok) setMessages(data);
    } catch(err) {
      console.error(err);
    }
  };

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendChatMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    try {
      await fetch("/api/local-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sender_name: nickname, message: newMessage }),
      });
      setNewMessage("");
      fetchChats();
    } catch (err) {
      toast.error("Failed to send message");
    }
  };

  const fetchLocalFiles = async () => {
    try {
      const res = await fetch("/api/local-files");
      const data = await res.json();
      if(res.ok) setLocalFiles(data);
    } catch(err) {
      console.error(err);
    } finally {
      setLoadingFiles(false);
    }
  }

  const deleteLocalFile = async (id) => {
    try {
      const res = await fetch(`/api/local-files/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Network file deleted");
      setLocalFiles(localFiles.filter(f => f.id !== id));
    } catch (err) {
      toast.error("Failed to delete file");
    }
  };

  const copyIp = () => {
    navigator.clipboard.writeText(localIp);
    toast.success("IP copied to clipboard!");
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    // Clear input so same file can be selected again
    event.target.value = null;
    
    const formData = new FormData();
    formData.append("file", file);
    formData.append("expiryMinutes", 60);

    setUploading(true);
    try {
      const res = await fetch(`/api/local-upload`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        toast.error("Upload failed");
        return;
      }

      toast.success("File beamed to local network! 🚀");
      fetchLocalFiles(); // refresh list
    } catch (err) {
      toast.error("Network Error: Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px 40px" }}>
        
      <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "24px" }}>
         <button className="btn-secondary" onClick={() => navigate("/")}>
           <ArrowLeft size={18} /> Back
         </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "32px", alignItems: "start" }}>
        {/* Left Column: Dropzone */}
        <div className="glass-panel" style={{ padding: "40px" }}>

      <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <div style={{ display: "inline-block", padding: "20px", background: "rgba(249, 115, 22, 0.1)", borderRadius: "50%", marginBottom: "24px" }}>
            <Wifi size={48} color="#f97316" />
          </div>

          <h2 style={{ marginBottom: "16px", marginTop: 0 }}>Network Dropzone</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: "32px", lineHeight: "1.6" }}>
            Any device on this Wi-Fi can open <strong style={{color: "var(--text-main)"}}>{localIp}</strong><br/> to instantly drop or download files below. No account needed!
          </p>

          <label className="btn-primary" style={{ padding: "16px 32px", fontSize: "1.1rem", cursor: uploading ? "not-allowed" : "pointer", opacity: uploading ? 0.7 : 1 }}>
              <UploadCloud size={24} />
              {uploading ? "Beaming to network..." : "Drop File"}
              <input type="file" style={{ display: "none" }} onChange={handleFileUpload} disabled={uploading} />
          </label>
      </div>

      <div style={{ marginTop: "40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--card-border)", paddingBottom: "16px", marginBottom: "24px" }}>
            <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: "8px" }}><RefreshCw size={18} className={loadingFiles ? "spin" : ""} color="var(--accent-blue)"/> Available on Network</h3>
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Live Updates</span>
        </div>

        {loadingFiles && localFiles.length === 0 ? (
           <p style={{ textAlign: "center", color: "var(--text-muted)" }}>Scanning network...</p>
        ) : localFiles.length === 0 ? (
           <div className="glass-card" style={{ textAlign: "center", padding: "40px" }}>
               <File size={32} color="var(--text-muted)" style={{ marginBottom: "16px" }} />
               <p style={{ margin: 0, color: "var(--text-muted)" }}>No files currently dropped on this network.</p>
           </div>
        ) : (
           <div style={{ display: "grid", gap: "16px" }}>
             {localFiles.map((file) => (
                <div key={file.id} className="glass-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px" }}>
                   <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                       <div style={{ padding: "10px", background: "rgba(249, 115, 22, 0.1)", borderRadius: "8px" }}>
                         <File size={20} color="#f97316" />
                       </div>
                       <div>
                           <div style={{ fontWeight: 500 }}>{file.original_filename}</div>
                           <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>
                               Expires soon • {file.download_count}/{file.max_download_limit} DLs
                           </div>
                       </div>
                   </div>
                   <div style={{ display: "flex", gap: "8px" }}>
                       <button className="btn-secondary" onClick={() => window.open(`/f/${file.short_code}`, "_blank")}>
                           <Download size={18} />
                       </button>
                       <button 
                           className="btn-secondary" 
                           style={{ color: "var(--danger-color, #ef4444)", borderColor: "rgba(239, 68, 68, 0.2)" }}
                           onClick={() => deleteLocalFile(file.id)}
                           title="Delete File"
                        >
                           <Trash2 size={18} />
                       </button>
                   </div>
                </div>
             ))}
           </div>
        )}
      </div>

       </div>

        {/* Right Column: Local Chat */}
        <div className="glass-panel" style={{ padding: "32px", display: "flex", flexDirection: "column", height: "650px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", borderBottom: "1px solid var(--card-border)", paddingBottom: "16px", marginBottom: "20px" }}>
            <div style={{ padding: "10px", background: "rgba(16, 185, 129, 0.1)", borderRadius: "8px" }}>
              <MessageSquare size={24} color="var(--accent-green)" />
            </div>
            <div>
               <h3 style={{ margin: "0 0 4px 0" }}>Local Chat</h3>
               <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Everyone on Wi-Fi can chat here</div>
            </div>
          </div>

          <div style={{ marginBottom: "16px" }}>
             <input 
               type="text" 
               placeholder="Enter a nickname (optional)" 
               value={nickname}
               onChange={(e) => setNickname(e.target.value)}
               className="input-field"
               style={{ padding: "10px 14px", fontSize: "0.9rem" }}
             />
          </div>

          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px", paddingRight: "8px" }}>
            {messages.length === 0 ? (
               <div style={{ textAlign: "center", color: "var(--text-muted)", marginTop: "auto", marginBottom: "auto" }}>
                  Say hello to the network! 👋
               </div>
            ) : (
               messages.map((msg, idx) => {
                 const isMe = msg.sender_name === nickname && nickname !== ""; // Simple visual indicator if nicknames match
                 return (
                   <div key={idx} style={{ 
                     alignSelf: isMe ? "flex-end" : "flex-start", 
                     background: isMe ? "rgba(59, 130, 246, 0.2)" : "rgba(255, 255, 255, 0.05)",
                     border: isMe ? "1px solid rgba(59, 130, 246, 0.5)" : "1px solid var(--card-border)",
                     padding: "12px 16px", 
                     borderRadius: "12px",
                     borderTopRightRadius: isMe ? "4px" : "12px",
                     borderTopLeftRadius: !isMe ? "4px" : "12px",
                     maxWidth: "85%"
                   }}>
                     <div style={{ fontSize: "0.75rem", color: "var(--accent-green)", marginBottom: "4px", fontWeight: 600 }}>
                        {msg.sender_name} <span style={{ color: "var(--text-muted)", fontWeight: "normal", marginLeft: "4px" }}>• {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                     </div>
                     <div style={{ wordBreak: "break-word" }}>{msg.message}</div>
                   </div>
                 );
               })
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={sendChatMessage} style={{ display: "flex", gap: "8px", marginTop: "20px" }}>
             <input 
               type="text" 
               placeholder="Type a message..." 
               value={newMessage}
               onChange={(e) => setNewMessage(e.target.value)}
               className="input-field"
               style={{ marginBottom: 0 }}
             />
             <button type="submit" className="btn-primary" disabled={!newMessage.trim()} style={{ padding: "12px" }}>
               <Send size={18} />
             </button>
          </form>
        </div>
      </div>
    </div>
  );
}