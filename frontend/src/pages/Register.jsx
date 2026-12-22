import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/authService';
import AuthShell from '../components/AuthShell';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';

function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const found = {};
    if (!form.name.trim()) found.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Enter a valid email';
    if (form.password.length < 6) found.password = 'Password must be at least 6 characters';
    if (form.confirm !== form.password) found.confirm = 'Passwords do not match';
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setLoading(true);
    try {
      // no role is sent: the backend decides it
      await register({ name: form.name, email: form.email, password: form.password });
      navigate('/login');
    } catch (err) {
      setServerError(errorText(err));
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
    <AuthShell title="First-time setup" subtitle="Create the first admin account">
      <Message type="danger" text={serverError} onClose={() => setServerError('')} />
      <form onSubmit={handleSubmit} noValidate>
        {field('name', 'Full name', 'text', 'bi-person', 'name')}
        {field('email', 'Email', 'email', 'bi-envelope', 'username')}
        {field('password', 'Password', 'password', 'bi-lock', 'new-password')}
        {field('confirm', 'Confirm password', 'password', 'bi-lock-fill', 'new-password')}
        <button className="btn btn-primary w-100 py-2" disabled={loading}>
          {loading ? 'Creating account...' : 'Create admin account'}
        </button>
      </form>
      <p className="mt-4 mb-0 text-center text-muted">
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </AuthShell>
  );
}

export default Register;