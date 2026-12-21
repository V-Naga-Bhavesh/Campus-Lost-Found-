import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogIn, LogOut, User, ShieldCheck } from 'lucide-react';

export default function Navbar({ currentUser, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogoutClick = () => {
    closeMenu();
    onLogout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          Campus Lost &amp; Found
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end onClick={closeMenu}>
            Dashboard
          </NavLink>
          <NavLink to="/browse" onClick={closeMenu}>
            Browse Items
          </NavLink>
          <NavLink to="/report-lost" onClick={closeMenu}>
            Report Lost
          </NavLink>
          <NavLink to="/report-found" onClick={closeMenu}>
            Report Found
          </NavLink>
          <NavLink to="/about" onClick={closeMenu}>
            About
          </NavLink>

          {!currentUser ? (
            <NavLink to="/login" className="nav-auth-btn" onClick={closeMenu}>
              <LogIn size={15} />
              Login
            </NavLink>
          ) : (
            <>
              <NavLink
                to={currentUser.role === 'admin' ? '/admin' : '/student'}
                className="nav-role-link"
                onClick={closeMenu}
              >
                {currentUser.role === 'admin' ? (
                  <ShieldCheck size={15} />
                ) : (
                  <User size={15} />
                )}
                {currentUser.role === 'admin' ? 'Admin Panel' : 'My Dashboard'}
              </NavLink>
              <button
                type="button"
                className="nav-logout-btn"
                onClick={handleLogoutClick}
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}