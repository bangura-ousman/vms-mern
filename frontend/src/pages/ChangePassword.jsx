import { useState } from 'react';
import { changePassword } from '../services/authService';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';

const empty = { currentPassword: '', newPassword: '', confirm: '' };

function ChangePassword() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: 'success', text: '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.currentPassword) found.currentPassword = 'Enter your current password';
    if (form.newPassword.length < 6) found.newPassword = 'Use at least 6 characters';
    if (form.confirm !== form.newPassword) found.confirm = 'Passwords do not match';
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm(empty);
      setMessage({ type: 'success', text: 'Password changed' });
    } catch (err) {
      setMessage({ type: 'danger', text: errorText(err) });
    } finally {
      setSaving(false);
    }
  };

  const input = (name, label, auto) => (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <input type="password" autoComplete={auto} value={form[name]}
        className={`form-control ${errors[name] ? 'is-invalid' : ''}`}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
      <div className="invalid-feedback">{errors[name]}</div>
    </div>
  );

  return (
    <>
      <h2 className="mb-3">Change password</h2>
      <Message {...message} onClose={() => setMessage({ ...message, text: '' })} />
      <form onSubmit={handleSubmit} noValidate className="card p-4">
        {input('currentPassword', 'Current password', 'current-password')}
        {input('newPassword', 'New password', 'new-password')}
        {input('confirm', 'Confirm new password', 'new-password')}
        <div>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Change password'}</button>
        </div>
      </form>
    </>
  );
}
export default ChangePassword;
