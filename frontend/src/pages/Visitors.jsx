import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getVisitors, deleteVisitor } from '../services/visitorService';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Message from '../components/Message';
import Pagination from '../components/Pagination';
import { errorText } from '../utils/errorText';
import BranchFilter from '../components/BranchFilter';

function Visitors() {
  const { user } = useAuth();
  const [visitors, setVisitors] = useState([]);
  const [branch, setBranch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: 'success', text: '' });

  const load = () => {
    setLoading(true);
    getVisitors({ search, branch: branch || undefined, page, limit: 8 })
      .then((res) => {
        setVisitors(res.data.data);
        setTotalPages(res.data.pagination.totalPages || 1);
      })
      .catch((err) => setMessage({ type: 'danger', text: errorText(err) }))
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(load, [search, branch, page]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this visitor?')) return;
    try {
      await deleteVisitor(id);
      setMessage({ type: 'success', text: 'Visitor deleted' });
      load();
    } catch (err) {
      setMessage({ type: 'danger', text: errorText(err) });
    }
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
        <h2 className="mb-0">Visitors</h2>
        <Link to="/visitors/new" className="btn btn-primary">Add visitor</Link>
      </div>
      <Message {...message} onClose={() => setMessage({ ...message, text: '' })} />
      <input
        className="form-control mb-3"
        placeholder="Search by name or ID number"
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
      />
      {user.role === 'admin' && (
        <div className="mb-3">
          <BranchFilter value={branch} onChange={(v) => { setBranch(v); setPage(1); }} />
        </div>
      )}
      {loading ? <Spinner /> : (
        <div className="table-responsive card shadow-sm">
          <table className="table mb-0 align-middle">
            <thead>
              <tr><th>Name</th><th>Phone</th><th>ID number</th><th></th></tr>
            </thead>
            <tbody>
              {visitors.map((v) => (
                <tr key={v._id}>
                  <td>{v.fullName}</td>
                  <td>{v.phone}</td>
                  <td>{v.idNumber || '-'}</td>
                  <td className="text-end">
                    <Link to={`/visitors/${v._id}`} className="btn btn-sm btn-outline-primary me-1">View</Link>
                    <Link to={`/visitors/${v._id}/edit`} className="btn btn-sm btn-outline-secondary me-1">Edit</Link>
                    {user.role === 'admin' && (
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(v._id)}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
              {visitors.length === 0 && (
                <tr><td colSpan="4" className="text-center text-muted">No visitors found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </>
  );
}
export default Visitors;