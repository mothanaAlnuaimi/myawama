import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Seeker pages
import HomePage from './pages/seeker/HomePage';
import JobsPage from './pages/seeker/JobsPage';
import JobDetailsPage from './pages/seeker/JobDetailsPage';
import ApplicationsPage from './pages/seeker/ApplicationsPage';
import ProfilePage from './pages/seeker/ProfilePage';
import NotificationsPage from './pages/seeker/NotificationsPage';

// Employer pages
import EmployerDashboard from './pages/employer/EmployerDashboard';
import CreateJobPage from './pages/employer/CreateJobPage';
import ApplicantsPage from './pages/employer/ApplicantsPage';
import EmployerJobsPage from './pages/employer/EmployerJobsPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';

// 🔥 شاشة التحميل الجديدة
function SplashScreen() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0a0f',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Tajawal, sans-serif',
      direction: 'rtl',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@900&display=swap');

        @keyframes revealText {
          0% { clip-path: inset(0 100% 0 0); opacity: 0; }
          10% { opacity: 1; }
          100% { clip-path: inset(0 0% 0 0); opacity: 1; }
        }

        @keyframes fillLine {
          0% { width: 0%; opacity: 0; }
          10% { opacity: 1; }
          100% { width: 100%; opacity: 1; }
        }

        @keyframes fadeInDot {
          0%, 60% { opacity: 0; transform: scale(0.5); }
          100% { opacity: 1; transform: scale(1); }
        }

        .splash-text {
          font-size: 64px;
          font-weight: 900;
          color: #ffffff;
          letter-spacing: -3px;
          line-height: 1;
          animation: revealText 1.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        .splash-dot {
          background: linear-gradient(135deg, #6366f1, #10b981);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: fadeInDot 1.4s ease forwards;
        }

        .splash-line-wrap {
          width: 280px;
          height: 3px;
          background: rgba(255,255,255,0.08);
          border-radius: 100px;
          margin-top: 24px;
          overflow: hidden;
        }

        .splash-line-fill {
          height: 100%;
          border-radius: 100px;
          background: linear-gradient(90deg, #6366f1, #a78bfa, #10b981);
          animation: fillLine 1.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        .splash-sub {
          margin-top: 16px;
          font-size: 14px;
          color: rgba(255,255,255,0.3);
          letter-spacing: 2px;
          text-transform: uppercase;
          animation: fadeInDot 2s ease forwards;
        }
      `}</style>

      <div className="splash-text">
        مياومة<span className="splash-dot">.</span>
      </div>

      <div className="splash-line-wrap">
        <div className="splash-line-fill" />
      </div>

      <div className="splash-sub">فرص العمل اليومية في الأردن</div>
    </div>
  );
}

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) return <SplashScreen />;

  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'EMPLOYER') return <Navigate to="/employer" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <SplashScreen />;

  if (user) {
    if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'EMPLOYER') return <Navigate to="/employer" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route path="/" element={
        <ProtectedRoute allowedRoles={['JOB_SEEKER']}><HomePage /></ProtectedRoute>
      } />
      <Route path="/jobs" element={
        <ProtectedRoute allowedRoles={['JOB_SEEKER']}><JobsPage /></ProtectedRoute>
      } />
      <Route path="/jobs/:id" element={
        <ProtectedRoute><JobDetailsPage /></ProtectedRoute>
      } />
      <Route path="/applications" element={
        <ProtectedRoute allowedRoles={['JOB_SEEKER']}><ApplicationsPage /></ProtectedRoute>
      } />
      <Route path="/notifications" element={
        <ProtectedRoute><NotificationsPage /></ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute><ProfilePage /></ProtectedRoute>
      } />

      <Route path="/employer" element={
        <ProtectedRoute allowedRoles={['EMPLOYER']}><EmployerDashboard /></ProtectedRoute>
      } />
      <Route path="/employer/create-job" element={
        <ProtectedRoute allowedRoles={['EMPLOYER']}><CreateJobPage /></ProtectedRoute>
      } />
      <Route path="/employer/jobs" element={
        <ProtectedRoute allowedRoles={['EMPLOYER']}><EmployerJobsPage /></ProtectedRoute>
      } />
      <Route path="/employer/applicants" element={
        <ProtectedRoute allowedRoles={['EMPLOYER']}><ApplicantsPage /></ProtectedRoute>
      } />

      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}