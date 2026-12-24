import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../services/authService';
import AuthShell from '../components/AuthShell';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState({ type: 'success', text: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setMessage({ type: 'danger', text: 'Enter a valid email address' });
      return;
    }
    setLoading(true);
    try {
      const res = await forgotPassword(email);
      setMessage({ type: 'success', text: res.data.message });
    } catch (err) {
      setMessage({ type: 'danger', text: errorText(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Forgot password" subtitle="We will email you a link to set a new one">
      <Message {...message} onClose={() => setMessage({ ...message, text: '' })} />
      <form onSubmit={handleSubmit} noValidate>
        <label className="form-label">Email</label>
        <input type="email" className="form-control mb-3" autoComplete="username"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn btn-primary w-100 py-2" disabled={loading}>
          {loading ? 'Sending...' : 'Send reset link'}
        </button>
      </form>
      <div className="mt-3 text-center"><Link to="/login">Back to sign in</Link></div>
    </AuthShell>
  );
}
export default ForgotPassword;
