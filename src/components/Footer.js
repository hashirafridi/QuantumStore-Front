import React from 'react';
import styles from './Footer.module.css';

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerContent}>
        <p>
        &copy; 2036 QuantumStore. All rights reserved. <br />
        Crafted with passion by the QuantumStore Team | Powered by modern web technologies
        </p>
      </div>
    </footer>
  );
};

export default Footer; 