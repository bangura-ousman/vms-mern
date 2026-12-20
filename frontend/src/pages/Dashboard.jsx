import { useEffect, useState } from 'react';
import { getStats } from '../services/dashboardService';
import Spinner from '../components/Spinner';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';

function Dashboard() {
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
    ['Inside now', stats.insideNow],
    ['Visits today', stats.today],
    ['This week', stats.week],
    ['This month', stats.month],
  ];

  return (
    <>
      <h2 className="mb-4">Dashboard</h2>
      <div className="row g-3 mb-4">
        {cards.map(([label, value]) => (
          <div className="col-6 col-md-3" key={label}>
            <div className="card shadow-sm text-center p-3">
              <div className="text-muted small">{label}</div>
              <div className="display-6 fw-bold">{value}</div>
            </div>
          </div>
        ))}
      </div>
      <h5>Recent visits</h5>
      <div className="table-responsive card shadow-sm">
        <table className="table mb-0">
          <thead>
            <tr><th>Visitor</th><th>Host</th><th>Department</th><th>Status</th><th>Check-in</th></tr>
          </thead>
          <tbody>
            {stats.recent.map((v) => (
              <tr key={v._id}>
                <td>{v.visitor?.fullName}</td>
                <td>{v.hostName}</td>
                <td>{v.department}</td>
                <td>
                  <span className={`badge ${v.status === 'checked-in' ? 'bg-success' : 'bg-secondary'}`}>
                    {v.status}
                  </span>
                </td>
                <td>{new Date(v.checkInTime).toLocaleString()}</td>
              </tr>
            ))}
            {stats.recent.length === 0 && (
              <tr><td colSpan="5" className="text-center text-muted">No visits yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
export default Dashboard;