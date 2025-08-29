import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGameDetails, useUpdateGame } from '../lib/gamesApi';
import { toast } from 'react-toastify';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import styles from './UpdateGame.module.css';

const UpdateGame = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: gameData, isLoading, isError } = useGameDetails(id);
  const updateGameMutation = useUpdateGame();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    developers: '',
    ratingsAverage: 0,
    video: '',
    profilePicture: null,
    pictures: [],
    genre: [],
    platform: 'pc',
    featured: false,
    gameFile: null,
    newGenre: ''
  });

  useEffect(() => {
    if (gameData) {
      setFormData({
        name: gameData.name || '',
        description: gameData.description || '',
        developers: gameData.developers || '',
        ratingsAverage: gameData.ratingsAverage || 0,
        video: gameData.video || '',
        profilePicture: gameData.profilePicture || null,
        pictures: gameData.pictures || [],
        genre: gameData.genre || [],
        platform: gameData.platform || 'pc',
        featured: gameData.featured || false,
        gameFile: null,
        newGenre: ''
      });
    }
  }, [gameData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileUpload = (e, field) => {
    const files = Array.from(e.target.files);
    if (field === 'profilePicture') {
      setFormData(prev => ({ ...prev, profilePicture: files[0] }));
    } else if (field === 'pictures') {
      setFormData(prev => ({ ...prev, pictures: [...prev.pictures, ...files] }));
    } else if (field === 'gameFile') {
      setFormData(prev => ({ ...prev, gameFile: files[0] }));
    }
  };

  const handleRemovePicture = (index) => {
    setFormData(prev => ({
      ...prev,
      pictures: prev.pictures.filter((_, i) => i !== index)
    }));
  };

  const handleGenreAdd = () => {
    if (formData.newGenre.trim() && !formData.genre.includes(formData.newGenre.trim())) {
      setFormData(prev => ({
        ...prev,
        genre: [...prev.genre, prev.newGenre.trim()],
        newGenre: ''
      }));
    }
  };

  const handleGenreRemove = (genreToRemove) => {
    setFormData(prev => ({
      ...prev,
      genre: prev.genre.filter(genre => genre !== genreToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formDataToSend = new FormData();

      // Only append fields that have changed
      if (formData.name && formData.name !== gameData.name) {
        formDataToSend.append('name', formData.name);
      }
      if (formData.description && formData.description !== gameData.description) {
        formDataToSend.append('description', formData.description);
      }
      if (formData.developers && formData.developers !== gameData.developers) {
        formDataToSend.append('developers', formData.developers);
      }
      if (formData.ratingsAverage !== undefined && formData.ratingsAverage !== gameData.ratingsAverage) {
        formDataToSend.append('ratingsAverage', formData.ratingsAverage);
      }
      if (formData.video && formData.video !== gameData.video) {
        formDataToSend.append('video', formData.video);
      }
      if (formData.platform && formData.platform !== gameData.platform) {
        formDataToSend.append('platform', formData.platform);
      }
      if (formData.featured !== undefined && formData.featured !== gameData.featured) {
        formDataToSend.append('featured', formData.featured);
      }

      // Only append new profile picture
      if (formData.profilePicture && formData.profilePicture !== gameData.profilePicture) {
        formDataToSend.append('profilePicture', formData.profilePicture);
      }
      // Only append new game file
      if (formData.gameFile) {
        formDataToSend.append('gameFile', formData.gameFile);
      }
      // Only append new pictures (not existing URLs)
      if (formData.pictures && formData.pictures.length > 0) {
        formData.pictures.forEach((picture) => {
          if (typeof picture !== 'string') {
            formDataToSend.append('pictures', picture);
          }
        });
      }
      // Only append genres if changed
      if (
        formData.genre &&
        JSON.stringify(formData.genre) !== JSON.stringify(gameData.genre)
      ) {
        formData.genre.forEach((genre) => {
          if (genre) formDataToSend.append('genre', genre);
        });
      }

      await updateGameMutation.mutateAsync({ gameId: id, formData: formDataToSend });
      toast.success('Game updated successfully!');
      navigate('/admin/games');
    } catch (error) {
      toast.error('Failed to update game');
    }
  };

  if (isLoading) return <div className={styles.loading}>Loading game details...</div>;
  if (isError) return <div className={styles.error}>Error loading game details</div>;

  return (
    <div className={styles.adminContainer}>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
      
      <h1 className={styles.adminTitle}>Update Game: {gameData?.name}</h1>
      
      <div className={styles.formsContainer}>
        <form onSubmit={handleSubmit} className={styles.gameForm}>
          <h2 className={styles.formTitle}>Update Game</h2>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Game Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={styles.input}
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className={styles.textarea}
              
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Developers</label>
            <input
              type="text"
              name="developers"
              value={formData.developers}
              onChange={handleChange}
              className={styles.input}
              
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Rating (0-5)</label>
            <input
              type="number"
              name="ratingsAverage"
              min="0"
              max="5"
              step="0.1"
              value={formData.ratingsAverage}
              onChange={handleChange}
              className={styles.input}
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Trailer</label>
            <input
              type="text"
              name="video"
              value={formData.video}
              onChange={handleChange}
              className={styles.input}
              placeholder="e.g., https://www.youtube.com/watch?v=..."
              
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Profile Picture</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFileUpload(e, 'profilePicture')}
              className={styles.fileInput}
            />
            {formData.profilePicture && (
              <div className={styles.previewContainer}>
                {typeof formData.profilePicture === 'string' ? (
                  <img 
                    src={formData.profilePicture} 
                    alt="Current profile" 
                    className={styles.imagePreview}
                  />
                ) : (
                  <span>{formData.profilePicture.name}</span>
                )}
              </div>
            )}
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Game Screenshots</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFileUpload(e, 'pictures')}
              className={styles.fileInput}
            />
            <div className={styles.picturesList}>
              {formData.pictures.map((picture, index) => (
                <div key={index} className={styles.pictureItem}>
                  {typeof picture === 'string' ? (
                    <img 
                      src={picture} 
                      alt={`Screenshot ${index}`} 
                      className={styles.smallPreview}
                    />
                  ) : (
                    <span>{picture.name}</span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemovePicture(index)}
                    className={styles.removeButton}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Game File</label>
            <input
              type="file"
              accept=".exe,.zip"
              onChange={(e) => handleFileUpload(e, 'gameFile')}
              className={styles.fileInput}
            />
            {formData.gameFile && (
              <div className={styles.previewContainer}>
                <span>{formData.gameFile.name}</span>
              </div>
            )}
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Genres</label>
            <div className={styles.genreInputContainer}>
              <input
                type="text"
                value={formData.newGenre}
                onChange={(e) => setFormData(prev => ({ ...prev, newGenre: e.target.value }))}
                className={styles.genreInput}
                placeholder="Add genre"
              />
              <button
                type="button"
                onClick={handleGenreAdd}
                className={styles.addGenreButton}
              >
                Add
              </button>
            </div>
            <div className={styles.genreTags}>
              {formData.genre.map((genre, index) => (
                <span key={index} className={styles.genreTag}>
                  {genre}
                  <button
                    type="button"
                    onClick={() => handleGenreRemove(genre)}
                    className={styles.removeGenreButton}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Platform</label>
            <select
              name="platform"
              value={formData.platform}
              onChange={handleChange}
              className={styles.select}
            >
              <option value="pc">PC</option>
              <option value="console">Console</option>
              <option value="mobile">Mobile</option>
            </select>
          </div>
          
          <div className={styles.checkboxGroup}>
            <input
              type="checkbox"
              id="featured"
              name="featured"
              checked={formData.featured}
              onChange={handleChange}
            />
            <label htmlFor="featured">Featured Game</label>
          </div>
          
          <button type="submit" className={styles.submitButton}>
            {updateGameMutation.isPending ? 'Updating Game...' : 'Update Game'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateGame;