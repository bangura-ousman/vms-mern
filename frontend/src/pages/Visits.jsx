import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getVisits, checkOut, deleteVisit } from '../services/visitService';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Message from '../components/Message';
import Pagination from '../components/Pagination';
import { errorText } from '../utils/errorText';
import BranchFilter from '../components/BranchFilter';

const fmt = (d) => (d ? new Date(d).toLocaleString() : '-');

function Visits() {
  const { user } = useAuth();
  const [visits, setVisits] = useState([]);
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [branch, setBranch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: 'success', text: '' });

  const load = () => {
    setLoading(true);
    getVisits({ status, from: date || undefined, to: date || undefined, branch: branch || undefined, page, limit: 8 })
      .then((res) => {
        setVisits(res.data.data);
        setTotalPages(res.data.pagination.totalPages || 1);
      })
      .catch((err) => setMessage({ type: 'danger', text: errorText(err) }))
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(load, [status, date, branch, page]);

  const run = async (action, okText) => {
    try {
      await action();
      setMessage({ type: 'success', text: okText });
      load();
    } catch (err) {
      setMessage({ type: 'danger', text: errorText(err) });
    }
  };

  const filters = [['', 'All'], ['checked-in', 'Checked in'], ['checked-out', 'Checked out']];

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
        <h2 className="mb-0">Visits</h2>
        <Link to="/visits/new" className="btn btn-primary">New check-in</Link>
      </div>
      <Message {...message} onClose={() => setMessage({ ...message, text: '' })} />
      <div className="d-flex flex-wrap gap-2 mb-3">
        <div className="btn-group">
          {filters.map(([value, label]) => (
            <button
              key={label}
              className={`btn ${status === value ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => { setStatus(value); setPage(1); }}
            >
              {label}
            </button>
          ))}
        </div>
        <input type="date" className="form-control w-auto" value={date}
          onChange={(e) => { setDate(e.target.value); setPage(1); }} />
        {user.role === 'admin' && <BranchFilter value={branch} onChange={(v) => { setBranch(v); setPage(1); }} />}
      </div>
      {loading ? <Spinner /> : (
        <div className="table-responsive card shadow-sm">
          <table className="table mb-0 align-middle">
            <thead>
              <tr><th>Visitor</th><th>Host</th><th>Department</th>{user.role === 'admin' && <th>Branch</th>}<th>Status</th><th>Check-in</th><th>Check-out</th><th></th></tr>
            </thead>
            <tbody>
              {visits.map((v) => (
                <tr key={v._id}>
                  <td>{v.visitor?.fullName}</td>
                  <td>{v.hostName}</td>
                  <td>{v.department}</td>
                  {user.role === 'admin' && <td>{v.branch || '-'}</td>}
                  <td>
                    <span className={`badge ${v.status === 'checked-in' ? 'bg-success' : 'bg-secondary'}`}>{v.status}</span>
                  </td>
                  <td>{fmt(v.checkInTime)}</td>
                  <td>{fmt(v.checkOutTime)}</td>
                  <td className="text-end text-nowrap">
                    {v.status === 'checked-in' && (
                      <button className="btn btn-sm btn-primary me-1"
                        onClick={() => run(() => checkOut(v._id), 'Visitor checked out')}>Check out</button>
                    )}
                    <Link to={`/visits/${v._id}/edit`} className="btn btn-sm btn-outline-secondary me-1">Edit</Link>
                    {user.role === 'admin' && (
                      <button className="btn btn-sm btn-outline-danger"
                        onClick={() => window.confirm('Delete this visit?') && run(() => deleteVisit(v._id), 'Visit deleted')}>
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {visits.length === 0 && (
                <tr><td colSpan={user.role === 'admin' ? 8 : 7} className="text-center text-muted">No visits found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </>
  );
}
export default Visits;
