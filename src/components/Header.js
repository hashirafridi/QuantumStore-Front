import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Header.module.css';
import { getToken, getUserRole } from '../lib/auth';

const Header = () => {
  const userRole = getUserRole();
  return (
    <header className={styles.header}>
      <div className={styles.top}>
        <div className={styles.mainLogo}>
          <Link to="/">
            <img src="/logoom.jpg" alt="Quantum Store Logo" />
          </Link>
        </div>
        
        <nav className={styles.navbar}>
          <ul style={{ display: 'flex', alignItems: 'center', gap: '40px', margin: 0 }}>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/browse">Browse</Link></li>
            <li><Link to="/details/687b87001b976ac8703663f3">Details</Link></li>
            <li><Link to="/hardware-checker">Game Finder</Link></li>
            {userRole === 'admin' && (
              <li>
                <Link
                  to="/admin/creation"
                  style={{
                    background: '#ec6090',
                    color: 'rgb(194, 255, 255)',
                    borderRadius: '20px',
                    padding: '7px 18px',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    marginLeft: '20px',
                    textDecoration: 'none',
                    boxShadow: '0 2px 8px 0 rgba(236,96,144,0.10)',
                    letterSpacing: '1px',
                    marginRight: '10px',
                  }}
                >
                  AdminPanel
                </Link>
              </li>
            )}
            <li className={styles.profilePic} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link to="/profile">
                Profile <img src="/profile-header.jpg" alt="Profile" />
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header; 