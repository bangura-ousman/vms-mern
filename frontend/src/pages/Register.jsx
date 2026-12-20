import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/authService';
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
      await register({ name: form.name, email: form.email, password: form.password });
      navigate('/login');
    } catch (err) {
      setServerError(errorText(err));
    } finally {
      setLoading(false);
    }
  };

  const input = (name, label, type = 'text') => (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <input name={name} type={type} className={`form-control ${errors[name] ? 'is-invalid' : ''}`}
        value={form[name]} onChange={handleChange} />
      <div className="invalid-feedback">{errors[name]}</div>
    </div>
  );

  return (
    <div className="container" style={{ maxWidth: 420, marginTop: 60 }}>
      <div className="card p-4 shadow-sm">
        <h2 className="mb-3">Create account</h2>
        <Message type="danger" text={serverError} onClose={() => setServerError('')} />
        <form onSubmit={handleSubmit} noValidate>
          {input('name', 'Full name')}
          {input('email', 'Email', 'email')}
          {input('password', 'Password', 'password')}
          {input('confirm', 'Confirm password', 'password')}
          <button className="btn btn-primary w-100" disabled={loading}>{loading ? 'Creating...' : 'Register'}</button>
        </form>
        <p className="mt-3 mb-0 text-center">Already registered? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}
export default Register;