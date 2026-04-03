import { useState } from "react";
import { Card } from "./components/Card";
import { Navbar } from "./components/Navbar";
import Upload from "./components/Upload";
import LocalShare from "./components/LocalShare";
import Drive from "./components/Drive";
import About from "./components/About";
import Contact from "./components/Contact";
import Auth from "./components/Auth";
import "./App.css";

function App() {
  const [active, setActive] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <div className="app">
      <Navbar setActive={setActive} isLoggedIn={isLoggedIn} />

      <div className="cards">
        <Card
          heading="Link based file Sharing"
          desc="Upload files & share via link"
          color="blue"
          onClick={() => setActive("upload")}
        />

        <Card
          heading="Local file sharing"
          desc="Share files on same WiFi network"
          color="orange"
          onClick={() => setActive("local")}
        />

        <Card
          heading="Drive"
          desc="Store & access files anytime"
          color="blue"
          onClick={() => setActive("drive")}
        />
      </div>

      <div className="content-box">
        {!active && (
          <div className="placeholder">
            <h2>Select a feature to get started</h2>
          </div>
        )}

        {active === "upload" && <Upload />}
        {active === "local" && <LocalShare />}

        {active === "drive" &&
          (isLoggedIn ? (
            <Drive />
          ) : (
            <h2>Please login to access Drive</h2>
          ))}

        {active === "about" && <About />}
        {active === "contact" && <Contact />}
        {active === "auth" && (
          <Auth setIsLoggedIn={setIsLoggedIn} setActive={setActive} />
        )}
      </div>
    </div>
  );
}

export default App;