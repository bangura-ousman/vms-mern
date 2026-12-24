import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Visitors from './pages/Visitors';
import VisitorForm from './pages/VisitorForm';
import VisitorDetails from './pages/VisitorDetails';
import Visits from './pages/Visits';
import VisitForm from './pages/VisitForm';
import Staff from './pages/Staff';
import StaffForm from './pages/StaffForm';
import ChangePassword from './pages/ChangePassword';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/password" element={<ChangePassword />} />
        <Route path="/visitors" element={<Visitors />} />
        <Route path="/visitors/new" element={<VisitorForm />} />
        <Route path="/visitors/:id" element={<VisitorDetails />} />
        <Route path="/visitors/:id/edit" element={<VisitorForm />} />
        <Route path="/visits" element={<Visits />} />
        <Route path="/visits/new" element={<VisitForm />} />
        <Route path="/visits/:id/edit" element={<VisitForm />} />
      </Route>
      <Route element={<ProtectedRoute roles={['admin']}><Layout /></ProtectedRoute>}>
        <Route path="/staff" element={<Staff />} />
        <Route path="/staff/new" element={<StaffForm />} />
        <Route path="/staff/:id/edit" element={<StaffForm />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}
export default App;
