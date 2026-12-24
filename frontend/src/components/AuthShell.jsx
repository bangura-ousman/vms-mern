import logo from '../assets/logo.svg';

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="signin-page">
      <div className="signin-card">
        <div className="text-center">
          <img src={logo} alt="VMS" height="48" className="mb-4" />
          <h2 className="mb-1">{title}</h2>
          <p className="text-muted mb-4">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
export default AuthShell;
