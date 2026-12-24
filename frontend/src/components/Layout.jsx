import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
  { to: '/visitors', label: 'Visitors', icon: 'bi-people' },
  { to: '/visits', label: 'Visits', icon: 'bi-clock-history', end: true },
  { to: '/visits/new', label: 'New check-in', icon: 'bi-door-open' },
  { to: '/staff', label: 'Staff', icon: 'bi-shield-lock', admin: true },
  { to: '/password', label: 'Change password', icon: 'bi-key' },
];

function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  const initials = user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="app-shell">
      <div className={`scrim ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <img src="/favicon.svg" alt="" height="38" />
          <div>
            <div className="brand-name">VMS</div>
            <div className="brand-sub">Visitor Management</div>
          </div>
        </div>
        <nav className="side-nav" onClick={() => setOpen(false)}>
          {links
            .filter((l) => !l.admin || user.role === 'admin')
            .map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end}
                className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
                <i className={`bi ${l.icon}`} /> {l.label}
              </NavLink>
            ))}
        </nav>
        <div className="side-foot">
          <button className="signout" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right" /> Sign out
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
            <i className="bi bi-list" />
          </button>
          <div className="ms-auto d-flex align-items-center gap-3">
            {/* <NavLink to="/visits/new" className="btn btn-primary btn-sm d-none d-sm-inline-flex">
              <i className="bi bi-plus-lg me-1" /> New check-in
            </NavLink> */}
            <div className="user-chip">
              <span className="avatar">{initials}</span>
              <div className="d-none d-sm-block lh-1">
                <div className="fw-semibold small mb-1">{user.name}</div>
                <span className="role-pill">{user.role}</span>
              </div>
            </div>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
export default Layout;