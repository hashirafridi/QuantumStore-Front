import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './SignUp.module.css';
import { signupUser } from '../lib/usersApi';
import { toast } from 'react-toastify';

const SignUp = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signupUser(form);
      toast.success('Account created successfully! You can now log in.');
      setForm({ name: '', email: '', password: '', confirmPassword: '' });
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.signUpPage}>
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

      <div className={styles.signUpContainer}>
        <div className={styles.logo}>
          <h1>QUANTUM STORE</h1>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label htmlFor="name">Full Name</label>
            <i className="fas fa-user"></i>
            <input type="text" id="name" placeholder="Enter your full name" value={form.name} onChange={handleChange} required />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="email">Email</label>
            <i className="fas fa-envelope"></i>
            <input type="email" id="email" placeholder="Enter your email" value={form.email} onChange={handleChange} required />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="password">Password</label>
            <i className="fas fa-lock"></i>
            <input type="password" id="password" placeholder="Create a password" value={form.password} onChange={handleChange} required />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="confirmPassword">Confirm Password</label>
            <i className="fas fa-lock"></i>
            <input type="password" id="confirmPassword" placeholder="Confirm your password" value={form.confirmPassword} onChange={handleChange} required />
          </div>

          <button type="submit" className={styles.signUpBtn} disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className={styles.loginLink}>
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </div>
    </div>
  );
};

export default SignUp;