import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';
import BranchFilter from '../components/BranchFilter';

const initials = (name = '') => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const statusLabel = (s) => (s === 'checked-in' ? 'Checked in' : 'Checked out');

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [branch, setBranch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getStats(branch)
      .then((res) => setStats(res.data.data))
      .catch((err) => setError(errorText(err)));
  }, [branch]);

  if (error) return <Message type="danger" text={error} />;
  if (!stats) return <Spinner />;

  const firstName = user.name.trim().split(/\s+/)[0];
  const recent = stats.recentVisits || [];
  const cards = [
    ['Inside now', stats.visitorsInside, 'bi-person-check', 'blue'],
    ['Visits today', stats.visitsToday, 'bi-calendar-day', 'green'],
    ['This week', stats.visitsThisWeek, 'bi-calendar-week', 'purple'],
    ['This month', stats.visitsThisMonth, 'bi-calendar3', 'orange'],
  ];

  const actions = [
    { to: '/visits/new', title: 'New check-in', sub: 'Start a visit', icon: 'bi-door-open', tone: 'q-blue' },
    { to: '/visitors/new', title: 'Add visitor', sub: 'Register a person', icon: 'bi-person-plus', tone: 'q-green' },
    { to: '/visits', title: 'Visit records', sub: 'Search the history', icon: 'bi-clock-history', tone: 'q-purple' },
    user.role === 'admin'
      ? { to: '/staff', title: 'Staff', sub: 'Manage accounts', icon: 'bi-shield-lock', tone: 'q-orange' }
      : { to: '/visitors', title: 'Visitors', sub: 'Browse the directory', icon: 'bi-people', tone: 'q-orange' },
  ];

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Hello, {firstName}</h2>
        <div className="text-muted">
          {user.branch ? `${user.branch} | ` : ''}{new Date().toDateString()}
        </div>
        {user.role === 'admin' && (
          <div className="mt-2"><BranchFilter value={branch} onChange={setBranch} /></div>
        )}
      </div>

      <div className="row g-3 mb-4">
        {cards.map(([label, value, icon, tone]) => (
          <div className="col-6 col-lg-3" key={label}>
            <div className={`gstat ${tone}`}>
              <i className={`bi ${icon} gicon`} />
              <div className="gvalue">{value}</div>
              <div className="glabel">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12">
          <div className="card p-4 h-100">
            <h5 className="mb-3">Quick actions</h5>
            <div className="d-grid gap-2">
              {actions.map((a) => (
                <Link key={a.to} to={a.to} className={`quick ${a.tone}`}>
                  <i className={`bi ${a.icon}`} />
                  <div>
                    <b>{a.title}</b>
                    <small>{a.sub}</small>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12">
          <div className="card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h5 className="mb-0">Recent visits</h5>
              <Link to="/visits">View all</Link>
            </div>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr><th>Visitor</th><th>Host</th><th>Status</th><th>Check-in</th></tr>
                </thead>
                <tbody>
                  {recent.map((v) => (
                    <tr key={v._id}>
                      <td className="fw-semibold text-nowrap">
                        <span className="mini-avatar">{initials(v.visitor?.fullName)}</span>
                        {v.visitor?.fullName}
                      </td>
                      <td>{v.hostName}</td>
                      <td>
                        <span className={`badge ${v.status === 'checked-in' ? 'bg-success' : 'bg-secondary'}`}>
                          {statusLabel(v.status)}
                        </span>
                      </td>
                      <td className="text-nowrap">{new Date(v.checkInTime).toLocaleString()}</td>
                    </tr>
                  ))}
                  {recent.length === 0 && (
                    <tr><td colSpan="4" className="text-center text-muted py-4">No visits yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
export default Dashboard;
