import logo from '../assets/logo.svg';

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="auth-wrap">
      <section className="auth-hero">
        <img src="/favicon.svg" alt="" height="56" className="mb-4" />
        <h1 className="display-6 fw-bold">Visitor Management System</h1>
        <p className="lead opacity-75">Know who is in your building, at every moment.</p>
        <ul className="hero-list">
          <li><i className="bi bi-lightning-charge" /> Register and check in visitors in seconds</li>
          <li><i className="bi bi-eye" /> See who is inside right now</li>
          <li><i className="bi bi-shield-check" /> Secure access with admin and receptionist roles</li>
        </ul>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <img src={logo} alt="VMS" height="44" className="mb-4" />
          <h2 className="mb-1">{title}</h2>
          <p className="text-muted mb-4">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  );
}
export default AuthShell;