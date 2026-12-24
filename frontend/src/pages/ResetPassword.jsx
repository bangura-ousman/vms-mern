import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../services/authService';
import AuthShell from '../components/AuthShell';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';

function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) return setError('Use at least 6 characters');
    if (password !== confirm) return setError('Passwords do not match');
    setError('');
    setLoading(true);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Set a new password" subtitle="Choose something only you know">
      <Message type="danger" text={error} onClose={() => setError('')} />
      {done ? (
        <p className="text-success">Your password has been changed.</p>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <label className="form-label">New password</label>
          <input type="password" className="form-control mb-3" autoComplete="new-password"
            value={password} onChange={(e) => setPassword(e.target.value)} />
          <label className="form-label">Confirm new password</label>
          <input type="password" className="form-control mb-3" autoComplete="new-password"
            value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <button className="btn btn-primary w-100 py-2" disabled={loading || !token}>
            {loading ? 'Saving...' : 'Save new password'}
          </button>
        </form>
      )}
      <div className="mt-3 text-center"><Link to="/login">Back to sign in</Link></div>
    </AuthShell>
  );
}
export default ResetPassword;
