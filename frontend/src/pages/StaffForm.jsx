import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getUser, getUsers, createUser, updateUser } from '../services/userService';
import { BRANCHES } from '../utils/branches';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';

const OTHER = '__other';

function StaffForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'receptionist', branch: '', isActive: true });
  const [newBranch, setNewBranch] = useState('');
  const [branches, setBranches] = useState(BRANCHES);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      getUser(id)
        .then((res) => setForm({ ...res.data, branch: res.data.branch || '', password: '' }))
        .catch((err) => setServerError(errorText(err)));
    }
  }, [id]);

  useEffect(() => {
    // branches that staff already use also appear in the list
    getUsers({ limit: 100 })
      .then((res) => {
        const used = res.data.data.map((u) => u.branch).filter(Boolean);
        setBranches([...new Set([...BRANCHES, ...used])]);
      })
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const validate = () => {
    const found = {};
    if (!form.name.trim()) found.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Enter a valid email';
    if ((!id || form.password) && form.password.length < 6) found.password = 'Password must be at least 6 characters';
    if (form.role === 'receptionist' && !form.branch) found.branch = 'Choose a branch for a receptionist';
    if (form.branch === OTHER && !newBranch.trim()) found.newBranch = 'Enter the new branch name';
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    let branch = form.branch;
    if (branch === OTHER) {
      const typed = newBranch.trim();
      // reuse an existing branch if the same name already exists
      branch = branches.find((b) => b.toLowerCase() === typed.toLowerCase()) || typed;
    }
    const data = { name: form.name, email: form.email, role: form.role, branch, isActive: form.isActive };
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
          <div className="col-md-6">
            <label className="form-label">Branch</label>
            <select name="branch" className={`form-select ${errors.branch ? 'is-invalid' : ''}`}
              value={form.branch} onChange={handleChange}>
              <option value="">{form.role === 'admin' ? 'All branches' : 'Select a branch'}</option>
              {branches.map((b) => <option key={b} value={b}>{b}</option>)}
              <option value={OTHER}>Other (add a new branch)</option>
            </select>
            <div className="invalid-feedback">{errors.branch}</div>
          </div>
          {form.branch === OTHER && (
            <div className="col-md-6">
              <label className="form-label">New branch name</label>
              <input
                className={`form-control ${errors.newBranch ? 'is-invalid' : ''}`}
                placeholder="e.g. Basse Branch"
                autoComplete="off"
                value={newBranch}
                onChange={(e) => setNewBranch(e.target.value)}
              />
              <div className="invalid-feedback">{errors.newBranch}</div>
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