import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// import { Link, useNavigate } from 'react-router-dom';
import { login } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';
import Message from '../components/Message';

function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const { saveLogin } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const found = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Enter a valid email address';
    if (form.password.length < 6) found.password = 'Password must be at least 6 characters';
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    setServerError('');
    try {
      const res = await login(form.email, form.password);
      const { token, user } = res.data.data;
      saveLogin(token, user);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Could not sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, type, icon, auto) => (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <div className="input-icon">
        <i className={`bi ${icon}`} />
        <input name={name} type={type} autoComplete={auto}
          className={`form-control ${errors[name] ? 'is-invalid' : ''}`}
          value={form[name]} onChange={handleChange} />
        <div className="invalid-feedback">{errors[name]}</div>
      </div>
    </div>
  );

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue">
      <Message type="danger" text={serverError} onClose={() => setServerError('')} />
      <form onSubmit={handleSubmit} noValidate>
        {field('email', 'Email', 'email', 'bi-envelope', 'username')}
        {field('password', 'Password', 'password', 'bi-lock', 'current-password')}
        <button className="btn btn-primary w-100 py-2" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
      {/* <p className="mt-4 mb-0 text-center text-muted">
        No account? <Link to="/register">Register</Link>
      </p> */}
    </AuthShell>
  );
}

export default Login;