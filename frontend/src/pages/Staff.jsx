import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getUsers, deleteUser } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Message from '../components/Message';
import Pagination from '../components/Pagination';
import { errorText } from '../utils/errorText';

function Staff() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: 'success', text: '' });

  const load = () => {
    setLoading(true);
    getUsers({ search, page, limit: 8 })
      .then((res) => {
        setUsers(res.data.data);
        setTotalPages(res.data.pagination.totalPages || 1);
      })
      .catch((err) => setMessage({ type: 'danger', text: errorText(err) }))
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(load, [search, page]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this staff account?')) return;
    try {
      await deleteUser(id);
      setMessage({ type: 'success', text: 'Staff account deleted' });
      load();
    } catch (err) {
      setMessage({ type: 'danger', text: errorText(err) });
    }
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
        <h2 className="mb-0">Staff</h2>
        <Link to="/staff/new" className="btn btn-primary">Add staff</Link>
      </div>
      <Message {...message} onClose={() => setMessage({ ...message, text: '' })} />
      <input className="form-control mb-3" placeholder="Search by name or email" value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      {loading ? <Spinner /> : (
        <div className="table-responsive card shadow-sm">
          <table className="table mb-0 align-middle">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Branch</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.role === 'admin' ? 'All branches' : u.branch || 'Not assigned'}</td>
                  <td><span className={`badge ${u.isActive ? 'bg-success' : 'bg-secondary'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td className="text-end text-nowrap">
                    <Link to={`/staff/${u._id}/edit`} className="btn btn-sm btn-outline-secondary me-1">Edit</Link>
                      {u._id !== user._id && (
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(u._id)}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan="6" className="text-center text-muted">No staff found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </>
  );
}
export default Staff;
