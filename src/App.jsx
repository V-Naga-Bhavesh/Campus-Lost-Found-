import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import EntryAnimation from './components/EntryAnimation';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Dashboard from './pages/Dashboard';
import BrowseItems from './pages/BrowseItems';
import ReportLost from './pages/ReportLost';
import ReportFound from './pages/ReportFound';
import ItemDetails from './pages/ItemDetails';
import About from './pages/About';
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { getCurrentUser, logoutUser } from './services/auth';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

  const handleLogin = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
  };

  return (
    <BrowserRouter>
      <div className="app-shell">
        <EntryAnimation />
        <Navbar currentUser={currentUser} onLogout={handleLogout} />
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/browse" element={<BrowseItems />} />
            <Route
              path="/report-lost"
              element={<ReportLost currentUser={currentUser} />}
            />
            <Route
              path="/report-found"
              element={<ReportFound currentUser={currentUser} />}
            />
            <Route
              path="/items/:id"
              element={<ItemDetails currentUser={currentUser} />}
            />
            <Route path="/about" element={<About />} />

            <Route
              path="/login"
              element={
                currentUser ? (
                  <Navigate
                    to={currentUser.role === 'admin' ? '/admin' : '/student'}
                    replace
                  />
                ) : (
                  <Login onLogin={handleLogin} />
                )
              }
            />

            <Route
              path="/student"
              element={
                !currentUser ? (
                  <Navigate to="/login" replace />
                ) : currentUser.role === 'admin' ? (
                  <Navigate to="/admin" replace />
                ) : (
                  <StudentDashboard currentUser={currentUser} />
                )
              }
            />

            <Route
              path="/admin"
              element={
                !currentUser ? (
                  <Navigate to="/login" replace />
                ) : currentUser.role !== 'admin' ? (
                  <Navigate to="/student" replace />
                ) : (
                  <AdminDashboard currentUser={currentUser} />
                )
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}