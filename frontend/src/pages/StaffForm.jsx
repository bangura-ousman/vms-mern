import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getUser, createUser, updateUser } from '../services/userService';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';
import { BRANCHES } from '../utils/branches';

function StaffForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'receptionist', branch: '', isActive: true });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      getUser(id)
        .then((res) => {
          const { name, email, role, isActive, branch = '' } = res.data.data.user;
          setForm({ name, email, role, isActive, branch, password: '' });
        })
        .catch((err) => setServerError(errorText(err)));
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const validate = () => {
    const found = {};
    if (!form.name.trim()) found.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Enter a valid email';
    if ((!id || form.password) && form.password.length < 6) found.password = 'Password must be at least 6 characters';
    if (form.role === 'receptionist' && !form.branch) found.branch = 'Select a branch';
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    const data = { name: form.name, email: form.email, role: form.role, branch: form.branch, isActive: form.isActive };
    if (form.password) data.password = form.password;

    setSaving(true);
    try {
      if (id) await updateUser(id, data);
      else await createUser(data);
      navigate('/staff');
    } catch (err) {
      setServerError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const input = (name, label, type = 'text') => (
    <div className="col-md-6">
      <label className="form-label">{label}</label>
      <input
        name={name}
        type={type}
        autoComplete={type === 'password' ? 'new-password' : 'off'}
        className={`form-control ${errors[name] ? 'is-invalid' : ''}`}
        value={form[name]}
        onChange={handleChange}
      />
      <div className="invalid-feedback">{errors[name]}</div>
    </div>
  );

  return (
    <>
      <h2 className="mb-3">{id ? 'Edit staff' : 'Add staff'}</h2>
      <Message type="danger" text={serverError} onClose={() => setServerError('')} />
      <form onSubmit={handleSubmit} noValidate autoComplete="off" className="card p-4">
        <div className="row g-3">
          {input('name', 'Full name')}
          {input('email', 'Email', 'email')}
          {input('password', id ? 'New password (leave blank to keep)' : 'Password', 'password')}
          <div className="col-md-6">
            <label className="form-label">Role</label>
            <select name="role" className="form-select" value={form.role} onChange={handleChange}>
              <option value="receptionist">Receptionist</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {form.role === 'receptionist' && (
            <div className="col-md-6">
              <label className="form-label">Branch</label>
              <select name="branch" className={`form-select ${errors.branch ? 'is-invalid' : ''}`}
                value={form.branch} onChange={handleChange}>
                <option value="">Select a branch</option>
                {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
              <div className="invalid-feedback">{errors.branch}</div>
            </div>
          )}
          <div className="col-12 form-check ms-2">
            <input id="active" name="isActive" type="checkbox" className="form-check-input"
              checked={form.isActive} onChange={handleChange} />
            <label htmlFor="active" className="form-check-label">Account is active</label>
          </div>
        </div>
        <div className="mt-4">
          <button className="btn btn-primary me-2" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/staff')}>Cancel</button>
        </div>
      </form>
    </>
  );
}
export default StaffForm;
