import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './Login.module.css'; // Reusing your existing styles
import { toast } from 'react-toastify';
import { forgotPassword, verifyOtp, resetPassword } from '../lib/usersApi';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPassword({ email });
      toast.success('OTP sent to your email!');
      setStep(2);
    } catch (err) {
      toast.error(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await verifyOtp({ email, otp });
      toast.success('OTP verified!');
      setStep(3);
    } catch (err) {
      toast.error(err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (newPassword !== confirmPassword) {
        throw new Error('Passwords do not match');
      }
      await resetPassword({ email, otp, password: newPassword, confirmPassword });
      toast.success('Password updated successfully!');
      setTimeout(() => window.location.href = '/login', 1500);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginPage}>
      <div className={styles.particles}>
        {[...Array(20)].map((_, i) => (
          <div key={i} className={styles.particle} style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: `${Math.random() * 20 + 5}px`,
            height: `${Math.random() * 20 + 5}px`,
            animationDelay: `${Math.random() * 15}s`
          }} />
        ))}
      </div>

      <div className={styles.loginContainer}>
        <div className={styles.logo}>
          <h1>QUANTUM STORE</h1>
        </div>

        {step === 1 && (
          <form onSubmit={handleSendOtp}>
            <h2 style={{ textAlign: 'center', marginBottom: '20px', color: 'rgba(255,255,255,0.9)' }}>
              Reset Password
            </h2>
            <div className={styles.inputGroup}>
              <label htmlFor="email">Email</label>
              <i className="fas fa-envelope"></i>
              <input 
                type="email" 
                id="email" 
                placeholder="Enter your email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
              />
            </div>

            <button type="submit" className={styles.loginBtn} disabled={loading}>
              {loading ? 'Sending...' : 'Send OTP'}
            </button>

            <div className={styles.register}>
              Remember your password? <Link to="/login">Login</Link>
            </div>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <h2 style={{ textAlign: 'center', marginBottom: '20px', color: 'rgba(255,255,255,0.9)' }}>
              Verify OTP
            </h2>
            <div className={styles.inputGroup}>
              <label htmlFor="otp">Enter OTP</label>
              <i className="fas fa-shield-alt"></i>
              <input 
                type="text" 
                id="otp" 
                placeholder="6-digit OTP" 
                value={otp} 
                onChange={(e) => setOtp(e.target.value)} 
                required 
                maxLength="6"
              />
            </div>

            <button type="submit" className={styles.loginBtn} disabled={loading}>
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>

            <div className={styles.register}>
              Didn't receive OTP? <button 
                type="button" 
                onClick={handleSendOtp}
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: 'var(--primary)', 
                  cursor: 'pointer',
                  padding: 0,
                  textDecoration: 'underline'
                }}
              >
                Resend
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            <h2 style={{ textAlign: 'center', marginBottom: '20px', color: 'rgba(255,255,255,0.9)' }}>
              Set New Password
            </h2>
            <div className={styles.inputGroup}>
              <label htmlFor="newPassword">New Password</label>
              <i className="fas fa-lock"></i>
              <input 
                type="password" 
                id="newPassword" 
                placeholder="Enter new password" 
                value={newPassword} 
                onChange={(e) => setNewPassword(e.target.value)} 
                required 
                minLength="8"
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="confirmPassword">Confirm Password</label>
              <i className="fas fa-lock"></i>
              <input 
                type="password" 
                id="confirmPassword" 
                placeholder="Confirm new password" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                required 
                minLength="8"
              />
            </div>

            <button type="submit" className={styles.loginBtn} disabled={loading}>
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;