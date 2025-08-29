import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './components/Home';
import Login from './components/Login';
import SignUp from './components/SignUp';
import Browse from './components/Browse';
import Details from './components/Details';
import Profile from './components/Profile';
import ForgotPassword from './components/ForgotPassword';
import AdminRoutes from './components/AdminRoutes';
import HardwareChecker from './components/HardwareChecker';
import './App.css';
import { isAuthenticated } from './lib/auth';

function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  return (
    <Router>
      <div className="App" style={{backgroundColor: "#1f1f1f"}}>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick pauseOnFocusLoss draggable pauseOnHover />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/hardware-checker" element={
            <ProtectedRoute>
              <>
                <Header />
                <HardwareChecker />
                <Footer />
              </>
            </ProtectedRoute>
          } />
          <Route path="/" element={
            <ProtectedRoute>
              <>
                <Header />
                <Home />
                <Footer />
              </>
            </ProtectedRoute>
          } />
          <Route path="/browse" element={
            <ProtectedRoute>
              <>
                <Header />
                <Browse />
                <Footer />
              </>
            </ProtectedRoute>
          } />
          <Route path="/details/:gameId" element={
            <ProtectedRoute>
              <>
                <Header />
                <Details />
                <Footer />
              </>
            </ProtectedRoute>
          } />
          <Route path="/details" element={
            <ProtectedRoute>
              <>
                <Header />
                <Details />
                <Footer />
              </>
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <>
                <Header />
                <Profile />
                <Footer />
              </>
            </ProtectedRoute>
          } />
          <Route path="/admin/*" element={
            <ProtectedRoute>
              <AdminRoutes />
            </ProtectedRoute>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
