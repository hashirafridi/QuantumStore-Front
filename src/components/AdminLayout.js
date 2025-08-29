import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styles from './AdminPanel.module.css';
import { FaBars, FaTimes } from 'react-icons/fa';

const AdminLayout = ({ children, title }) => {
  const [showMenu, setShowMenu] = useState(false);
  const location = useLocation();

  const toggleMenu = () => {
    setShowMenu(!showMenu);
  };

  const isActive = (path) => {
    return location.pathname === path ? styles.active : '';
  };

  return (
    <div className={styles.adminContainer}>
      {/* Header with Hamburger Menu */}
      <header className={styles.adminHeader}>
        <div className={styles.menuButton} onClick={toggleMenu}>
          {showMenu ? <FaTimes /> : <FaBars />}
        </div>
        <h1>{title}</h1>
        <Link to="/" style={{
          marginLeft: 'auto',
          background: '#ec6090',
          color: 'white',
          border: 'none',
          borderRadius: '20px',
          padding: '0.5rem 1.2rem',
          cursor: 'pointer',
          fontWeight: 600,
          textDecoration: 'none',
          fontSize: '1rem',
          boxShadow: '0 2px 8px 0 rgba(236,96,144,0.10)'
        }}>
          Back to Client Side
        </Link>
      </header>

      {/* Sidebar Navigation */}
      <div className={`${styles.sidebar} ${showMenu ? styles.show : ''}`}>
        <nav>
          <ul>
            <li>
              <Link to="/admin/creation" className={isActive('/admin/creation')}>
                Creation Management
              </Link>
            </li>
            <li>
              <Link to="/admin/games" className={isActive('/admin/games')}>
                Games Management
              </Link>
            </li>
            <li>
              <Link to="/admin/userManage" className={isActive('/admin/userManage')}>
                Users Management
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      {/* Main Content Area */}
      <main className={styles.adminMain}>
        {children}
      </main>
    </div>
  );
};

export default AdminLayout;