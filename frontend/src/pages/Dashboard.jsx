import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';

const initials = (name = '') => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const dayName = (d) => new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
const statusLabel = (s) => (s === 'checked-in' ? 'Checked in' : 'Checked out');

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getStats()
      .then((res) => setStats(res.data.data))
      .catch((err) => setError(errorText(err)));
  }, []);

  if (error) return <Message type="danger" text={error} />;
  if (!stats) return <Spinner />;

  const firstName = user.name.trim().split(/\s+/)[0];
  const daily = stats.daily || [];
  const byDepartment = (stats.byDepartment || []).slice(0, 5);
  const recent = stats.recentVisits || [];
  const maxDay = Math.max(...daily.map((d) => d.count), 1);
  const maxDept = Math.max(...byDepartment.map((d) => d.count), 1);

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
        <div className="col-lg-8">
          <div className="card p-4 h-100">
            <h5 className="mb-1">Visits this week</h5>
            <div className="text-muted small mb-2">Number of check-ins per day, last 7 days</div>
            {daily.length === 0 ? (
              <div className="text-muted py-5 text-center">No data yet</div>
            ) : (
              <div className="bars">
                {daily.map((d) => (
                  <div className="bar-col" key={d.date} title={`${d.date}: ${d.count} visits`}>
                    <div className="bar-track">
                      <div className="bar" style={{ height: `${(d.count / maxDay) * 100}%` }} />
                    </div>
                    <div className="bar-label">{dayName(d.date)}<b>{d.count}</b></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="col-lg-4">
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
        <div className="col-lg-5">
          <div className="card p-4 h-100">
            <h5 className="mb-1">Visits by department</h5>
            <div className="text-muted small mb-3">Where visitors go most</div>
            {byDepartment.length === 0 && <div className="text-muted">No data yet</div>}
            {byDepartment.map((d) => (
              <div className="dept-row" key={d.department}>
                <div className="d-flex justify-content-between small">
                  <span>{d.department}</span>
                  <b>{d.count}</b>
                </div>
                <div className="dept-track">
                  <div className="dept-fill" style={{ width: `${(d.count / maxDept) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="col-lg-7">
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
