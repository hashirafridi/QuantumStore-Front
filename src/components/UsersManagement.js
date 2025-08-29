import React, { useState, useEffect } from 'react';
import { FaUserShield, FaUser, FaTrash } from 'react-icons/fa';
import { confirmAlert } from 'react-confirm-alert';
import 'react-confirm-alert/src/react-confirm-alert.css';
import { toast } from 'react-toastify';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import styles from './AdminPanel.module.css';
import { useGetAllUsers, assignRole, deleteUser } from '../lib/usersApi'; // Import your actual API functions
import { getUserId } from '../lib/auth';

const UsersManagement = () => {
  const { data: usersData, isLoading, isError, error, refetch } = useGetAllUsers();
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const currentUserId = getUserId();

  useEffect(() => {
    if (usersData) {
      const sortedUsers = [...usersData.data].sort((a, b) => 
        b.role === 'admin' ? 1 : -1
      );
      setUsers(sortedUsers);
      setTotalUsers(usersData.results);
    }
  }, [usersData]);

  const handleRoleChange = async (userId, currentRole) => {
    confirmAlert({
      title: 'Confirm Role Change',
      message: `Are you sure you want to change this user's role to ${currentRole === 'admin' ? 'user' : 'admin'}?`,
      buttons: [
        {
          label: 'Confirm',
          onClick: async () => {
            try {
              const newRole = currentRole === 'admin' ? 'user' : 'admin';
              await assignRole({ id: userId, role: newRole });
              
              // Optimistically update the UI
              setUsers(prevUsers => 
                prevUsers.map(user => 
                  user._id === userId 
                    ? { ...user, role: newRole } 
                    : user
                ).sort((a, b) => b.role === 'admin' ? 1 : -1)
              );
              
              toast.success(`Role updated to ${newRole}`);
              refetch(); // Refresh data to ensure consistency
            } catch (err) {
              toast.error('Failed to update role');
              console.error('Role update error:', err);
            }
          }
        },
        {
          label: 'Cancel',
          onClick: () => toast.info('Role change cancelled')
        }
      ]
    });
  };

  const handleDelete = (userId) => {
    confirmAlert({
      title: 'Confirm Deletion',
      message: 'Are you sure you want to permanently delete this user?',
      buttons: [
        {
          label: 'Delete',
          onClick: async () => {
            try {
              await deleteUser(userId);
              setUsers(prev => prev.filter(user => user._id !== userId));
              setTotalUsers(prev => prev - 1);
              toast.success('User deleted successfully');
              refetch();
            } catch (err) {
              toast.error('Failed to delete user');
              console.error('Delete user error:', err);
            }
          }
        },
        {
          label: 'Cancel',
          onClick: () => toast.info('Deletion cancelled')
        }
      ]
    });
  };

  return (
    <div className={styles.gamesList}>
      <ToastContainer position="top-right" autoClose={1500} />
      {/* Total Count Header */}
      <div className={styles.listHeader} style={{ justifyContent: 'space-between' }}>
        <span className={styles.totalCount}>Total Users: {totalUsers}</span>
        <span className={styles.headerName}>User Management</span>
        <span className={styles.headerActions}>Actions</span>
      </div>
      
      {/* Column Headers */}
      <div className={styles.listHeader}>
        <span className={styles.headerIndex}>#</span>
        <span className={styles.headerName}>Name</span>
        <span className={styles.headerEmail}>Email</span>
        <span className={styles.headerRole}>Role</span>
        <span className={styles.headerActions}>Actions</span>
      </div>
      
      {isLoading ? (
        <div className={styles.loading}>Loading users...</div>
      ) : isError ? (
        <div className={styles.error}>{error?.message || 'Failed to load users'}</div>
      ) : users.length > 0 ? (
        users.map((user, index) => {
          const isSelf = user._id === currentUserId;
          return (
            <div key={user._id} className={styles.gameRow}>
              <div className={styles.gameIndex}>{index + 1}</div>
              <div className={styles.gameName}>{user.name}</div>
              <div className={styles.gameEmail}>{user.email}</div>
              <div className={styles.gameRole}>{user.role}</div>
              <div className={styles.gameActions}>
                <button 
                  className={`${styles.updateBtn} ${user.role === 'admin' ? styles.adminActive : ''}`}
                  onClick={() => handleRoleChange(user._id, user.role)}
                  disabled={isSelf}
                >
                  {user.role === 'admin' ? <FaUserShield /> : <FaUser />}
                  {user.role === 'admin' ? ' Make User' : ' Make Admin'}
                </button>
                <button 
                  className={styles.deleteBtn}
                  onClick={() => handleDelete(user._id)}
                  disabled={isSelf}
                >
                  <FaTrash /> Delete
                </button>
              </div>
            </div>
          );
        })
      ) : (
        <div className={styles.noGames}>No users found</div>
      )}
    </div>
  );
};

export default UsersManagement;