import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, ShieldCheck, AlertCircle, LogIn } from 'lucide-react';
import {
  loginStudent,
  registerStudent,
  loginAdmin,
  DEMO_CREDENTIALS,
} from '../services/auth';

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from;

  const [role, setRole] = useState('student'); // 'student' | 'admin'
  const [studentMode, setStudentMode] = useState('signin'); // 'signin' | 'signup'
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    rollNumber: '',
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setError('');
    setFormData({ name: '', rollNumber: '', email: '', password: '' });
  };

  const fillDemo = () => {
    setError('');
    if (role === 'admin') {
      setFormData({
        name: '',
        rollNumber: '',
        email: DEMO_CREDENTIALS.admin.email,
        password: DEMO_CREDENTIALS.admin.password,
      });
    } else {
      setStudentMode('signin');
      setFormData({
        name: '',
        rollNumber: '',
        email: DEMO_CREDENTIALS.student.email,
        password: DEMO_CREDENTIALS.student.password,
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    try {
      let user;
      if (role === 'admin') {
        user = loginAdmin({ email: formData.email, password: formData.password });
      } else if (studentMode === 'signup') {
        user = registerStudent(formData);
      } else {
        user = loginStudent({ email: formData.email, password: formData.password });
      }

      onLogin(user);

      if (redirectTarget && redirectTarget !== '/login') {
        navigate(redirectTarget, { replace: true });
      } else {
        navigate(user.role === 'admin' ? '/admin' : '/student', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your details.');
    }
  };

  return (
    <section className="page-container auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Campus Lost &amp; Found Login</h1>
          <p>Sign in as a student to manage your reports and claim requests, or as an admin to moderate campus listings.</p>
        </div>

        <div className="role-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={role === 'student'}
            className={`role-tab ${role === 'student' ? 'active' : ''}`}
            onClick={() => handleRoleSwitch('student')}
          >
            <User size={18} />
            Student
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={role === 'admin'}
            className={`role-tab ${role === 'admin' ? 'active' : ''}`}
            onClick={() => handleRoleSwitch('admin')}
          >
            <ShieldCheck size={18} />
            Admin
          </button>
        </div>

        {role === 'student' && (
          <div className="sub-tabs">
            <button
              type="button"
              className={studentMode === 'signin' ? 'active' : ''}
              onClick={() => {
                setStudentMode('signin');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={studentMode === 'signup' ? 'active' : ''}
              onClick={() => {
                setStudentMode('signup');
                setError('');
              }}
            >
              Create Student Account
            </button>
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {role === 'student' && studentMode === 'signup' && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name *</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g., Arjun Mehta"
                />
              </div>
              <div className="form-group">
                <label htmlFor="rollNumber">Roll Number / Student ID *</label>
                <input
                  id="rollNumber"
                  name="rollNumber"
                  type="text"
                  value={formData.rollNumber}
                  onChange={handleChange}
                  placeholder="e.g., 25CS104"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">
              {role === 'admin' ? 'Admin Email *' : 'Campus Email *'}
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder={role === 'admin' ? 'admin@campus.edu' : 'student@campus.edu'}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder={
                role === 'student' && studentMode === 'signup'
                  ? 'Minimum 6 characters'
                  : 'Enter your password'
              }
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            <LogIn size={18} />
            {role === 'admin'
              ? 'Sign In as Admin'
              : studentMode === 'signup'
              ? 'Create Account & Sign In'
              : 'Sign In as Student'}
          </button>
        </form>

        <div className="demo-box">
          <div>
            <strong>Demo {role === 'admin' ? 'Admin' : 'Student'}:</strong>{' '}
            {role === 'admin'
              ? `${DEMO_CREDENTIALS.admin.email} / ${DEMO_CREDENTIALS.admin.password}`
              : `${DEMO_CREDENTIALS.student.email} / ${DEMO_CREDENTIALS.student.password}`}
          </div>
          <button type="button" className="btn btn-sm btn-secondary" onClick={fillDemo}>
            Auto-fill
          </button>
        </div>
      </div>
    </section>
  );
}