import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { getVisitors, createVisitor } from '../services/visitorService';
import { getVisit, checkIn, updateVisit } from '../services/visitService';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';
import { useAuth } from '../context/AuthContext';
import { BRANCHES, loadBranches } from '../utils/branches';

const emptyPerson = { fullName: '', phone: '', idType: '', idNumber: '' };

function VisitForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [branches, setBranches] = useState(BRANCHES);

  useEffect(() => {
    if (isAdmin) loadBranches().then(setBranches).catch(() => {});
  }, [isAdmin]);
  const location = useLocation();
  const [mode, setMode] = useState('existing'); // existing = returning visitor, new = first visit
  const [visitors, setVisitors] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [q, setQ] = useState(location.state?.search || '');
  const [visitorName, setVisitorName] = useState('');
  const [person, setPerson] = useState(emptyPerson);
  const [form, setForm] = useState({ visitor: '', hostName: '', department: '', purpose: '', notes: '', branch: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      getVisit(id)
        .then((res) => {
          const v = res.data.data.visit;
          setVisitorName(v.visitor?.fullName);
          setForm({
            visitor: v.visitor?._id,
            hostName: v.hostName,
            department: v.department,
            purpose: v.purpose,
            notes: v.notes || '',
          });
        })
        .catch((err) => setServerError(errorText(err)));
    } else {
      getVisitors({ search: q, limit: 20 })
        .then((res) => {
          const list = res.data.data;
          setVisitors(list);
          setLoaded(true);
          setForm((f) => ({
            ...f,
            // when you search, pick the first match; otherwise keep your choice if it is still listed
            visitor: q.trim() && list.length ? list[0]._id : list.some((v) => v._id === f.visitor) ? f.visitor : '',
          }));
        })
        .catch((err) => setServerError(errorText(err)));
    }
  }, [id, q]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handlePerson = (e) => setPerson({ ...person, [e.target.name]: e.target.value });

  const validate = () => {
    const found = {};
    if (!id && mode === 'new') {
      if (!person.fullName.trim()) found.fullName = 'Full name is required';
      if (!/^[0-9+\s-]{7,}$/.test(person.phone)) found.phone = 'Enter a valid phone number';
      if (person.idNumber.trim() && !person.idType) found.idType = 'Choose the ID type';
    } else if (!form.visitor) {
      found.visitor = 'Select a visitor';
    }
    if (!form.hostName.trim()) found.hostName = 'Host name is required';
    if (!form.department.trim()) found.department = 'Department is required';
    if (!form.purpose.trim()) found.purpose = 'Purpose is required';
    if (!id && isAdmin && !form.branch) found.branch = 'Select the branch';
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      let visitorId = form.visitor;
      if (!id && mode === 'new') {
        // step 1: save the new person
        const created = await createVisitor(person);
        visitorId = created.data.data.visitor._id;
        // if the check-in below fails, the person is already saved, so switch to "returning visitor"
        setMode('existing');
        setQ(created.data.data.visitor.fullName);
      }
      // step 2: record the visit
      if (id) await updateVisit(id, form);
      else await checkIn({ ...form, visitor: visitorId });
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
      <input
        name={name}
        className={`form-control ${errors[name] ? 'is-invalid' : ''}`}
        value={form[name]}
        onChange={handleChange}
      />
      <div className="invalid-feedback">{errors[name]}</div>
    </div>
  );

  const personInput = (name, label) => (
    <div className="col-md-6">
      <label className="form-label">{label}</label>
      <input
        name={name}
        autoComplete="off"
        className={`form-control ${errors[name] ? 'is-invalid' : ''}`}
        value={person[name]}
        onChange={handlePerson}
      />
      <div className="invalid-feedback">{errors[name]}</div>
    </div>
  );

  const tab = (value, label) => (
    <button
      type="button"
      className={`btn btn-sm ${mode === value ? 'btn-primary' : 'btn-outline-primary'}`}
      onClick={() => setMode(value)}
    >
      {label}
    </button>
  );

  return (
    <>
      <h2 className="mb-3">{id ? 'Edit visit' : 'New check-in'}</h2>
      <Message type="danger" text={serverError} onClose={() => setServerError('')} />
      <form onSubmit={handleSubmit} noValidate className="card p-4">
        <div className="row g-3">
          {id ? (
            <div className="col-12"><strong>Visitor:</strong> {visitorName}</div>
          ) : (
            <>
              <div className="col-12">
                <div className="btn-group">
                  {tab('existing', 'Returning visitor')}
                  {tab('new', 'New visitor')}
                </div>
              </div>

              {mode === 'existing' ? (
                <>
                  <div className="col-md-6">
                    <label className="form-label">Visitor's name or ID number</label>
                    <input
                      className="form-control"
                      placeholder="Start typing to search"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Select visitor</label>
                    <select
                      name="visitor"
                      className={`form-select ${errors.visitor ? 'is-invalid' : ''}`}
                      value={form.visitor}
                      onChange={handleChange}
                    >
                      <option value="">Select a visitor</option>
                      {visitors.map((v) => (
                        <option key={v._id} value={v._id}>
                          {v.fullName}{v.idNumber ? ` (${v.idNumber})` : ''}
                        </option>
                      ))}
                    </select>
                    <div className="invalid-feedback">{errors.visitor}</div>
                    {loaded && visitors.length === 0 && (
                      <div className="form-text text-danger">
                        No registered visitor found.{' '}
                        <button
                          type="button"
                          className="btn btn-link btn-sm p-0 align-baseline"
                          onClick={() => {
                            setPerson({ ...person, fullName: q });
                            setMode('new');
                          }}
                        >
                          {q.trim() ? `Register "${q.trim()}" as a new visitor` : 'Register a new visitor'}
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  {personInput('fullName', 'Full name')}
                  {personInput('phone', 'Phone')}
                  <div className="col-md-6">
                    <label className="form-label">ID type</label>
                    <select
                      name="idType"
                      className={`form-select ${errors.idType ? 'is-invalid' : ''}`}
                      value={person.idType}
                      onChange={handlePerson}
                    >
                      <option value="">No ID presented</option>
                      <option>National ID</option>
                      <option>Passport</option>
                      <option>Driver's License</option>
                      <option>Other</option>
                    </select>
                    <div className="invalid-feedback">{errors.idType}</div>
                  </div>
                  {personInput('idNumber', 'ID number (optional)')}
                </>
              )}
              <hr className="my-1" />
            </>
          )}
          {!id && isAdmin && (
            <div className="col-md-6">
              <label className="form-label">Branch</label>
              <select name="branch" className={`form-select ${errors.branch ? 'is-invalid' : ''}`}
                value={form.branch} onChange={handleChange}>
                <option value="">Select a branch</option>
                {branches.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
              <div className="invalid-feedback">{errors.branch}</div>
            </div>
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
          <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/visits')}>
            Cancel
          </button>
        </div>
      </form>
    </>
  );
}
export default VisitForm;
