import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  const link = ({ isActive }) => `nav-link ${isActive ? 'active fw-semibold' : ''}`;

  return (
    <>
      <nav className="navbar navbar-expand-md navbar-dark bg-dark">
        <div className="container">
          <span className="navbar-brand fw-bold">VMS</span>
          <button className="navbar-toggler" onClick={() => setOpen(!open)}>
            <span className="navbar-toggler-icon" />
          </button>
          <div className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
            <ul className="navbar-nav me-auto" onClick={() => setOpen(false)}>
              <li className="nav-item"><NavLink to="/dashboard" className={link}>Dashboard</NavLink></li>
              <li className="nav-item"><NavLink to="/visitors" className={link}>Visitors</NavLink></li>
              <li className="nav-item"><NavLink to="/visits" className={link}>Visits</NavLink></li>
              <li className="nav-item"><NavLink to="/visits/new" className={link}>New check-in</NavLink></li>
              {user.role === 'admin' && (
                <li className="nav-item"><NavLink to="/staff" className={link}>Staff</NavLink></li>
              )}
            </ul>
            <span className="text-light me-3">
              {user.name} <span className="badge bg-primary">{user.role}</span>
            </span>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Sign out</button>
          </div>
        </div>
      </nav>
      <main className="container py-4">
        <Outlet />
      </main>
    </>
  );
}
export default Layout;