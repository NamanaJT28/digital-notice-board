import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="navbar">
      <div className="brand">
        <span className="logo">📋</span>
        <div>
          <strong>Digital Notice Board</strong>
          <small>{import.meta.env.VITE_COLLEGE_NAME || "College"}</small>
        </div>
      </div>
      <div className="nav-right">
        {children}
        {user?.role === "admin" && (
          <select style={{ width: "auto" }} value="" aria-label="Open portal" onChange={(e) => e.target.value && navigate(e.target.value)}>
            <option value="">Open portal...</option>
            <option value="/admin">Admin</option>
            <option value="/principal">Principal</option>
            <option value="/hod">HOD</option>
            <option value="/teacher">Teacher</option>
            <option value="/student">Student</option>
          </select>
        )}
        <span className="user-chip">{user?.name} · {user?.role.toUpperCase()}</span>
        <button className="btn btn-outline" onClick={logout}>Logout</button>
      </div>
    </header>
  );
}
