import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../../store/slices/authSlice';
import { toggleTheme } from '../../store/slices/themeSlice';
import { 
  FaHome, 
  FaCalendarAlt, 
  FaChartBar, 
  FaUser, 
  FaSignOutAlt, 
  FaLightbulb,
  FaBars,
  FaTimes
} from 'react-icons/fa';
import './Layout.css';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { isDarkMode } = useSelector((state) => state.theme);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleThemeToggle = () => {
    dispatch(toggleTheme());
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const canAccessReports = user && (user.role === 'admin' || user.role === 'employee');
  const canCreateEvents = user && (user.role === 'admin' || user.role === 'employee');

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand" onClick={closeMobileMenu}>
          <FaCalendarAlt className="brand-icon" />
          EventManager
        </Link>

        <div className="navbar-toggle" onClick={toggleMobileMenu}>
          {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
        </div>

        <div className={`navbar-menu ${isMobileMenuOpen ? 'active' : ''}`}>
          <div className="navbar-nav">
            <Link 
              to="/dashboard" 
              className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
              onClick={closeMobileMenu}
            >
              <FaHome className="nav-icon" />
              Dashboard
            </Link>

            <Link 
              to="/events" 
              className={`nav-link ${isActive('/events') ? 'active' : ''}`}
              onClick={closeMobileMenu}
            >
              <FaCalendarAlt className="nav-icon" />
              Events
            </Link>

            {canAccessReports && (
              <Link 
                to="/reports" 
                className={`nav-link ${isActive('/reports') ? 'active' : ''}`}
                onClick={closeMobileMenu}
              >
                <FaChartBar className="nav-icon" />
                Reports
              </Link>
            )}
          </div>

          <div className="navbar-actions">
            <button 
              className="theme-toggle"
              onClick={handleThemeToggle}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <FaLightbulb className={`lightbulb-icon ${isDarkMode ? 'active' : ''}`} />
            </button>

            <div className="user-menu">
              <button className="user-button">
                <FaUser className="user-icon" />
                <span className="user-name">
                  {user?.firstName} {user?.lastName}
                </span>
                <span className="user-role">({user?.role})</span>
              </button>
              
              <div className="user-dropdown">
                <Link 
                  to="/profile" 
                  className="dropdown-item"
                  onClick={closeMobileMenu}
                >
                  <FaUser className="dropdown-icon" />
                  Profile
                </Link>
                <button 
                  className="dropdown-item logout-btn"
                  onClick={handleLogout}
                >
                  <FaSignOutAlt className="dropdown-icon" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {canCreateEvents && (
        <Link to="/events/new" className="floating-add-btn">
          <span>+</span>
        </Link>
      )}
    </nav>
  );
};

export default Navbar;