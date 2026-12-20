import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getVisitor, createVisitor, updateVisitor } from '../services/visitorService';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';

const empty = { fullName: '', phone: '', email: '', idType: 'National ID', idNumber: '', company: '' };

function VisitorForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      getVisitor(id)
        .then((res) => setForm({ ...empty, ...res.data }))
        .catch((err) => setServerError(errorText(err)));
    }
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const found = {};
    if (!form.fullName.trim()) found.fullName = 'Full name is required';
    if (!/^[0-9+\s-]{7,}$/.test(form.phone)) found.phone = 'Enter a valid phone number';
    if (!form.idNumber.trim()) found.idNumber = 'ID number is required';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Enter a valid email';
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      if (id) await updateVisitor(id, form);
      else await createVisitor(form);
      navigate('/visitors');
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
        className={`form-control ${errors[name] ? 'is-invalid' : ''}`}
        value={form[name] || ''}
        onChange={handleChange}
      />
      <div className="invalid-feedback">{errors[name]}</div>
    </div>
  );

  return (
    <>
      <h2 className="mb-3">{id ? 'Edit visitor' : 'Add visitor'}</h2>
      <Message type="danger" text={serverError} onClose={() => setServerError('')} />
      <form onSubmit={handleSubmit} noValidate className="card shadow-sm p-4">
        <div className="row g-3">
          {input('fullName', 'Full name')}
          {input('phone', 'Phone')}
          {input('email', 'Email (optional)', 'email')}
          <div className="col-md-6">
            <label className="form-label">ID type</label>
            <select name="idType" className="form-select" value={form.idType} onChange={handleChange}>
              <option>National ID</option>
              <option>Passport</option>
              <option>Driver's License</option>
            </select>
          </div>
          {input('idNumber', 'ID number')}
          {input('company', 'Company (optional)')}
        </div>
        <div className="mt-4">
          <button className="btn btn-primary me-2" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/visitors')}>Cancel</button>
        </div>
      </form>
    </>
  );
}
export default VisitorForm;