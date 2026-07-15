/**
 * Navbar component — shows brand name, logged-in user info, and logout button.
 * Only rendered when a user is authenticated.
 */
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">📝</span>
        <span className="navbar-title">NoteApp</span>
      </div>
      <div className="navbar-actions">
        {user && (
          <>
            <span className="navbar-user">Hello, {user.username}</span>
            <button onClick={handleLogout} className="btn btn-outline btn-sm">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
