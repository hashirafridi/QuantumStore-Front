import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAllGames, useDeleteGame } from '../lib/gamesApi';
import { FaEdit, FaTrash } from 'react-icons/fa';
import styles from './AdminPanel.module.css';
import { confirmAlert } from 'react-confirm-alert';
import 'react-confirm-alert/src/react-confirm-alert.css';
import { toast } from 'react-toastify';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const GamesManagement = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { data: allGames, isLoading, isError } = useAllGames();
  const deleteGameMutation = useDeleteGame();

  useEffect(() => {
    if (allGames) {
      setGames(allGames.data);
      setLoading(false);
    }
    if (isError) {
      setError('Failed to load games');
      setLoading(false);
    }
  }, [allGames, isError]);

  const handleDelete = (gameId) => {
    confirmAlert({
      title: 'Confirm Deletion',
      message: 'Are you sure you want to delete this game? This action cannot be undone.',
      buttons: [
        {
          label: 'Delete',
          onClick: async () => {
            try {
              await deleteGameMutation.mutateAsync(gameId);
              setGames(prevGames => prevGames.filter(game => game.id !== gameId));
            } catch (err) {
              setError('Failed to delete game');
            }
          }
        },
        {
          label: 'Cancel',
          onClick: () => {
            toast.info('Deletion cancelled.');
          }
        }
      ]
    });
  };

  const handleUpdate = (gameId) => {
    toast.info('Navigating to update game page...');
    navigate(`/admin/update-game/${gameId}`);
  };

  return (
    <div className={styles.gamesList}>
      <ToastContainer position="top-right" autoClose={1500} />
      <div className={styles.listHeader}>
        <span className={styles.headerIndex}>Count</span>
        <span className={styles.headerImage}>Image</span>
        <span className={styles.headerName}>Game Name</span>
        <span className={styles.headerActions}>Actions</span>
      </div>
      
      {loading ? (
        <div className={styles.loading}>Loading games...</div>
      ) : error ? (
        <div className={styles.error}>{error}</div>
      ) : games && games.length > 0 ? (
        games.map((game, index) => (
          <div key={game.id} className={styles.gameRow}>
            <div className={styles.gameIndex}>{index + 1}</div>
            <div className={styles.gameImage}>
              <img 
                src={game.profilePicture || '/default-game.png'} 
                alt={game.name}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/default-game.png';
                }}
              />
            </div>
            <div className={styles.gameName}>{game.name}</div>
            <div className={styles.gameActions}>
              <button 
                className={styles.updateBtn}
                onClick={() => handleUpdate(game.id)}
              >
                <FaEdit /> Update
              </button>
              <button 
                className={styles.deleteBtn}
                onClick={() => handleDelete(game.id)}
              >
                <FaTrash /> Delete
              </button>
            </div>
          </div>
        ))
      ) : (
        <div className={styles.noGames}>No games found</div>
      )}
    </div>
  );
};

export default GamesManagement;