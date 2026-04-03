export const Navbar = ({ setActive, isLoggedIn }) => {
  return (
    <div className="navbar">
      <div className="nav-left">
        <h2 onClick={() => setActive(null)} className="text-xl">SecureShare</h2>
      </div>

      <div className="nav-right">
        <span onClick={() => setActive("about")}>About</span>
        <span onClick={() => setActive("contact")}>Contact</span>

        <button onClick={() => setActive("auth")}>
          {isLoggedIn ? "Profile" : "Login / Sign-up"}
        </button>
      </div>
    </div>
  );
};