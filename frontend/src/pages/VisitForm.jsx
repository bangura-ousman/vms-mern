import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getVisitors } from '../services/visitorService';
import { getVisit, checkIn, updateVisit } from '../services/visitService';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';

function VisitForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [visitors, setVisitors] = useState([]);
  const [q, setQ] = useState('');
  const [visitorName, setVisitorName] = useState('');
  const [form, setForm] = useState({ visitor: '', hostName: '', department: '', purpose: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      getVisit(id)
        .then((res) => {
          const v = res.data;
          setVisitorName(v.visitor?.fullName);
          setForm({ visitor: v.visitor?._id, hostName: v.hostName, department: v.department, purpose: v.purpose, notes: v.notes || '' });
        })
        .catch((err) => setServerError(errorText(err)));
    } else {
      getVisitors({ search: q, limit: 20 })
        .then((res) => setVisitors(res.data.data))
        .catch((err) => setServerError(errorText(err)));
    }
  }, [id, q]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const found = {};
    if (!form.visitor) found.visitor = 'Select a visitor';
    if (!form.hostName.trim()) found.hostName = 'Host name is required';
    if (!form.department.trim()) found.department = 'Department is required';
    if (!form.purpose.trim()) found.purpose = 'Purpose is required';
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      if (id) await updateVisit(id, form);
      else await checkIn(form);
      navigate('/visits');
    } catch (err) {
      setServerError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const input = (name, label) => (
    <div className="col-md-6">
      <label className="form-label">{label}</label>
      <input name={name} className={`form-control ${errors[name] ? 'is-invalid' : ''}`}
        value={form[name]} onChange={handleChange} />
      <div className="invalid-feedback">{errors[name]}</div>
    </div>
  );

  return (
    <>
      <h2 className="mb-3">{id ? 'Edit visit' : 'New check-in'}</h2>
      <Message type="danger" text={serverError} onClose={() => setServerError('')} />
      <form onSubmit={handleSubmit} noValidate className="card shadow-sm p-4">
        <div className="row g-3">
          {id ? (
            <div className="col-12"><strong>Visitor:</strong> {visitorName}</div>
          ) : (
            <>
              <div className="col-md-6">
                <label className="form-label">Find visitor</label>
                <input className="form-control" placeholder="Type a name or ID number"
                  value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Visitor</label>
                <select name="visitor" className={`form-select ${errors.visitor ? 'is-invalid' : ''}`}
                  value={form.visitor} onChange={handleChange}>
                  <option value="">Select a visitor</option>
                  {visitors.map((v) => (
                    <option key={v._id} value={v._id}>{v.fullName} ({v.idNumber})</option>
                  ))}
                </select>
                <div className="invalid-feedback">{errors.visitor}</div>
              </div>
            </>
          )}
          {input('hostName', 'Host (person being visited)')}
          {input('department', 'Department')}
          {input('purpose', 'Purpose of visit')}
          {input('notes', 'Notes (optional)')}
        </div>
        <div className="mt-4">
          <button className="btn btn-primary me-2" disabled={saving}>
            {saving ? 'Saving...' : id ? 'Save changes' : 'Check in visitor'}
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/visits')}>Cancel</button>
        </div>
      </form>
    </>
  );
}
export default VisitForm;