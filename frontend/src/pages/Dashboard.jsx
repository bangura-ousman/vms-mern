import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';

const statusLabel = (s) => (s === 'checked-in' ? 'Checked in' : 'Checked out');

function Dashboard() {
  const { user } = useAuth();
  const firstName = user.name.trim().split(/\s+/)[0];
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getStats()
      .then((res) => setStats(res.data))
      .catch((err) => setError(errorText(err)));
  }, []);

  if (error) return <Message type="danger" text={error} />;
  if (!stats) return <Spinner />;

  const cards = [
    ['Inside now', stats.insideNow, 'bi-person-check'],
    ['Visits today', stats.today, 'bi-calendar-day'],
    ['This week', stats.week, 'bi-calendar-week'],
    ['This month', stats.month, 'bi-calendar3'],
  ];

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
        <div>
          <h2 className="mb-1">Hello, {firstName}</h2>
          <div className="text-muted">{user.branch ? `${user.branch} | ` : ''}{new Date().toDateString()}</div>
        </div>
        <div className="d-flex gap-2">
          <Link to="/visitors/new" className="btn btn-outline-primary"><i className="bi bi-person-plus me-2" />Add visitor</Link>
          <Link to="/visits/new" className="btn btn-primary"><i className="bi bi-door-open me-2" />New check-in</Link>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {cards.map(([label, value, icon]) => (
          <div className="col-6 col-lg-3" key={label}>
            <div className="card stat-card">
              <div className="stat-icon"><i className={`bi ${icon}`} /></div>
              <div>
                <div className="stat-value">{value}</div>
                <div className="stat-label">{label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="d-flex justify-content-between align-items-center mb-2">
        <h5 className="mb-0">Recent visits</h5>
        <Link to="/visits">View all</Link>
      </div>
      <div className="table-responsive card">
        <table className="table align-middle">
          <thead>
            <tr><th>Visitor</th><th>Host</th><th>Department</th><th>Status</th><th>Check-in</th></tr>
          </thead>
          <tbody>
            {stats.recent.map((v) => (
              <tr key={v._id}>
                <td className="fw-semibold">{v.visitor?.fullName}</td>
                <td>{v.hostName}</td>
                <td>{v.department}</td>
                <td>
                  <span className={`badge ${v.status === 'checked-in' ? 'bg-success' : 'bg-secondary'}`}>
                    {statusLabel(v.status)}
                  </span>
                </td>
                <td>{new Date(v.checkInTime).toLocaleString()}</td>
              </tr>
            ))}
            {stats.recent.length === 0 && (
              <tr><td colSpan="5" className="text-center text-muted py-4">No visits yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
export default Dashboard;