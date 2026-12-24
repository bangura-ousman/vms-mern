import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getVisitor } from '../services/visitorService';
import Spinner from '../components/Spinner';
import Message from '../components/Message';
import { errorText } from '../utils/errorText';

function VisitorDetails() {
  const { id } = useParams();
  const [visitor, setVisitor] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getVisitor(id)
      .then((res) => setVisitor({ ...res.data.data.visitor, visits: res.data.data.visits }))
      .catch((err) => setError(errorText(err)));
  }, [id]);

  if (error) return <Message type="danger" text={error} />;
  if (!visitor) return <Spinner />;

  return (
    <>
      <div className="card shadow-sm p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between gap-2">
          <div>
            <h3 className="mb-1">{visitor.fullName}</h3>
            <div className="text-muted">{visitor.phone} | {visitor.idNumber ? `${visitor.idType}: ${visitor.idNumber}` : 'No ID'}</div>
            {visitor.company && <div className="text-muted">{visitor.company}</div>}
          </div>
          <div>
            <Link to={`/visitors/${id}/edit`} className="btn btn-outline-secondary me-2">Edit</Link>
            <Link to="/visitors" className="btn btn-outline-primary">Back</Link>
          </div>
        </div>
      </div>
      <h5>Visit history</h5>
      <div className="table-responsive card shadow-sm">
        <table className="table mb-0">
          <thead>
            <tr><th>Host</th><th>Department</th><th>Purpose</th><th>Status</th><th>Check-in</th></tr>
          </thead>
          <tbody>
            {(visitor.visits || []).map((v) => (
              <tr key={v._id}>
                <td>{v.hostName}</td>
                <td>{v.department}</td>
                <td>{v.purpose}</td>
                <td>
                  <span className={`badge ${v.status === 'checked-in' ? 'bg-success' : 'bg-secondary'}`}>{v.status}</span>
                </td>
                <td>{new Date(v.checkInTime).toLocaleString()}</td>
              </tr>
            ))}
            {(!visitor.visits || visitor.visits.length === 0) && (
              <tr><td colSpan="5" className="text-center text-muted">No visits yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
export default VisitorDetails;
