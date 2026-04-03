import React from "react";
import { useNavigate } from "react-router-dom";
import { Link, Wifi, HardDrive } from "lucide-react";
import { Card } from "./Card";

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div>
      <div className="page-header">
        <h1>Secure-Share</h1>
        <p>Seamless file sharing across your devices and the web.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px" }}>
        <Card
          heading="Link Based Sharing"
          desc="Upload files to our secure servers and share them via link."
          color="blue"
          icon={<Link size={32} color="var(--accent-blue)" />}
          onClick={() => navigate("/upload")}
        />

        <Card
          heading="Local File Sharing"
          desc="Share files directly with devices on the same WiFi network."
          color="orange"
          icon={<Wifi size={32} color="#f97316" />}
          onClick={() => navigate("/local")}
        />

        <Card
          heading="Secure Drive"
          desc="Store and access your private files anytime."
          color="purple"
          icon={<HardDrive size={32} color="var(--accent-purple)" />}
          onClick={() => navigate("/drive")}
        />
      </div>
    </div>
  );
}
