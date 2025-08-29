import React, { useState, useMemo } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import styles from './AdminPage.module.css';
import hardwareData from '../data/hardwareOptions.json';
import { useCreateGame, useCreateRequirement } from '../lib/gamesApi';

const AdminPage = () => {
  // Game data state
  const [gameData, setGameData] = useState({
    name: '',
    description: '',
    developers: '',
    trailer: '',
    pfp: null,
    pictures: [],
    gameFile: null,
    genres: [],
    newGenre: ''
  });

  // Requirements state
  const [minimumRequirements, setMinimumRequirements] = useState({
    os: '',
    ram: '',
    storage: '',
    cpu: '',
    gpu: ''
  });

  const [recommendedRequirements, setRecommendedRequirements] = useState({
    os: '',
    ram: '',
    storage: '',
    cpu: '',
    gpu: ''
  });

  // Search states for minimum requirements
  const [minCpuSearch, setMinCpuSearch] = useState('');
  const [minGpuSearch, setMinGpuSearch] = useState('');

  // Search states for recommended requirements
  const [recCpuSearch, setRecCpuSearch] = useState('');
  const [recGpuSearch, setRecGpuSearch] = useState('');

  // API mutation hooks
  const createGameMutation = useCreateGame();
  const createRequirementMutation = useCreateRequirement();

  // Process hardware data with search filtering for minimum requirements
  const filteredMinCpuOptions = useMemo(() => {
    const cpus = Object.entries(hardwareData.cpu)
      .map(([name, score]) => ({ name, score }))
      .sort((a, b) => b.score - a.score);
    
    return minCpuSearch 
      ? cpus.filter(cpu => 
          cpu.name.toLowerCase().includes(minCpuSearch.toLowerCase())
        )
      : cpus;
  }, [minCpuSearch]);

  const filteredMinGpuOptions = useMemo(() => {
    const gpus = Object.entries(hardwareData.gpu)
      .map(([name, score]) => ({ name, score }))
      .sort((a, b) => b.score - a.score);
    
    return minGpuSearch 
      ? gpus.filter(gpu => 
          gpu.name.toLowerCase().includes(minGpuSearch.toLowerCase())
        )
      : gpus;
  }, [minGpuSearch]);

  // Process hardware data with search filtering for recommended requirements
  const filteredRecCpuOptions = useMemo(() => {
    const cpus = Object.entries(hardwareData.cpu)
      .map(([name, score]) => ({ name, score }))
      .sort((a, b) => b.score - a.score);
    
    return recCpuSearch 
      ? cpus.filter(cpu => 
          cpu.name.toLowerCase().includes(recCpuSearch.toLowerCase())
        )
      : cpus;
  }, [recCpuSearch]);

  const filteredRecGpuOptions = useMemo(() => {
    const gpus = Object.entries(hardwareData.gpu)
      .map(([name, score]) => ({ name, score }))
      .sort((a, b) => b.score - a.score);
    
    return recGpuSearch 
      ? gpus.filter(gpu => 
          gpu.name.toLowerCase().includes(recGpuSearch.toLowerCase())
        )
      : gpus;
  }, [recGpuSearch]);

  const handleGameInputChange = (e) => {
    const { name, value } = e.target;
    setGameData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e, field) => {
    const files = Array.from(e.target.files);
    if (field === 'pfp') {
      setGameData(prev => ({ ...prev, pfp: files[0] }));
    } else if (field === 'gameFile') {
      setGameData(prev => ({ ...prev, gameFile: files[0] }));
    } else if (field === 'pictures') {
      // For pictures, append new files to existing array
      setGameData(prev => ({ 
        ...prev, 
        pictures: [...prev.pictures, ...files]
      }));
    }
  };

  const handleGenreAdd = () => {
    if (gameData.newGenre.trim() && !gameData.genres.includes(gameData.newGenre.trim())) {
      setGameData(prev => ({
        ...prev,
        genres: [...prev.genres, prev.newGenre.trim()],
        newGenre: ''
      }));
    }
  };

  const handleGenreRemove = (genreToRemove) => {
    setGameData(prev => ({
      ...prev,
      genres: prev.genres.filter(genre => genre !== genreToRemove)
    }));
  };

  const handleRequirementsChange = (e) => {
    const { name, value } = e.target;
    setMinimumRequirements(prev => ({ ...prev, [name]: value }));
  };

  const handleRecommendedRequirementsChange = (e) => {
    const { name, value } = e.target;
    setRecommendedRequirements(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitGame = (e) => {
    e.preventDefault();
    
    // Validate that all required fields are filled
    const requiredGameFields = ['name', 'description', 'developers', 'trailer'];
    const missingGameFields = requiredGameFields.filter(field => !gameData[field] || gameData[field].trim() === '');
    
    if (missingGameFields.length > 0) {
      toast.error(`❌ Please fill in all required game fields: ${missingGameFields.join(', ')}`);
      return;
    }
    
    if (!gameData.pfp) {
      toast.error('❌ Please upload a profile picture');
      return;
    }
    
    if (gameData.genres.length === 0) {
      toast.error('❌ Please add at least one genre');
      return;
    }
    
    // Validate minimum requirements
    const requiredMinFields = ['cpu', 'gpu', 'ram', 'storage'];
    const missingMinFields = requiredMinFields.filter(field => !minimumRequirements[field] || minimumRequirements[field].toString().trim() === '');
    
    if (missingMinFields.length > 0) {
      toast.error(`❌ Please fill in all minimum requirement fields: ${missingMinFields.join(', ')}`);
      return;
    }
    
    // Validate recommended requirements
    const missingRecFields = requiredMinFields.filter(field => !recommendedRequirements[field] || recommendedRequirements[field].toString().trim() === '');
    
    if (missingRecFields.length > 0) {
      toast.error(`❌ Please fill in all recommended requirement fields: ${missingRecFields.join(', ')}`);
      return;
    }
    
    toast.info('🔄 Starting game creation process...');
    
    // First create minimum requirements
    createRequirementMutation.mutate(minimumRequirements, {
      onSuccess: (minReqData) => {
        const minReqId = minReqData._id || minReqData.id || minReqData.data?._id;
        toast.success('✅ Minimum requirements created successfully!');
        
        // Then create recommended requirements
        createRequirementMutation.mutate(recommendedRequirements, {
          onSuccess: (recReqData) => {
            const recReqId = recReqData._id || recReqData.id || recReqData.data?._id;
            toast.success('✅ Recommended requirements created successfully!');
            
            // Finally create game with both requirement IDs
            const gameDataWithReqs = {
              ...gameData,
              minimumReq: minReqId,
              recommendedReq: recReqId
            };
            
            createGameMutation.mutate(gameDataWithReqs, {
              onSuccess: (gameData) => {
                toast.success('🎮 Game created successfully! All data has been saved.');
                
                // Reset all forms
                setGameData({
                  name: '',
                  description: '',
                  developers: '',
                  trailer: '',
                  pfp: null,
                  pictures: [],
                  gameFile: null,
                  genres: [],
                  newGenre: ''
                });
                
                setMinimumRequirements({
                  os: '',
                  ram: '',
                  storage: '',
                  cpu: '',
                  gpu: ''
                });
                
                setRecommendedRequirements({
                  os: '',
                  ram: '',
                  storage: '',
                  cpu: '',
                  gpu: ''
                });
                
                // Reset search fields
                setMinCpuSearch('');
                setMinGpuSearch('');
                setRecCpuSearch('');
                setRecGpuSearch('');
              },
              onError: (error) => {
                toast.error('❌ Failed to create game. Please try again.');
              }
            });
          },
          onError: (error) => {
            toast.error('❌ Failed to create recommended requirements. Please try again.');
          }
        });
      },
      onError: (error) => {
        toast.error('❌ Failed to create minimum requirements. Please try again.');
      }
    });
  };

  const handleSubmitRequirements = (e) => {
    e.preventDefault();
    toast.info('Please use the "Save Game Data" button to create requirements along with the game.');
  };

  const handleSubmitRecommendedRequirements = (e) => {
    e.preventDefault();
    toast.info('Please use the "Save Game Data" button to create requirements along with the game.');
  };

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
      
      <h1 className={styles.adminTitle}>Game Data Management</h1>
      
      <div className={styles.formsContainer}>
        {/* Game Data Form */}
        <form onSubmit={handleSubmitGame} className={styles.gameForm}>
          <h2 className={styles.formTitle}>Add New Game</h2>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Game Name</label>
            <input
              type="text"
              name="name"
              value={gameData.name}
              onChange={handleGameInputChange}
              className={styles.input}
              required
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Description</label>
            <textarea
              name="description"
              value={gameData.description}
              onChange={handleGameInputChange}
              className={styles.textarea}
              required
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Developers</label>
            <input
              type="text"
              name="developers"
              value={gameData.developers}
              onChange={handleGameInputChange}
              className={styles.input}
              required
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Trailer</label>
            <input
              type="text"
              name="trailer"
              value={gameData.trailer}
              onChange={handleGameInputChange}
              className={styles.input}
              placeholder="e.g., https://www.youtube.com/watch?v=..."
              required
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Profile Picture</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFileUpload(e, 'pfp')}
              className={styles.fileInput}
              required
            />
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
            {gameData.pictures.length > 0 && (
              <div className={styles.picturesPreview}>
                <p>Selected pictures ({gameData.pictures.length}):</p>
                <div className={styles.picturesList}>
                  {gameData.pictures.map((picture, index) => (
                    <div key={index} className={styles.pictureItem}>
                      <span>{picture.name}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const newPictures = gameData.pictures.filter((_, i) => i !== index);
                          setGameData(prev => ({ ...prev, pictures: newPictures }));
                        }}
                        className={styles.removePictureButton}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Game File</label>
            <input
  type="file"
  accept=".exe,.rar,.zip,.7z"
  onChange={(e) => handleFileUpload(e, 'gameFile')}
  className={styles.fileInput}
/>
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Genres</label>
            <div className={styles.genreInputContainer}>
              <input 
                type="text"
                value={gameData.newGenre}
                onChange={(e) => setGameData(prev => ({ ...prev, newGenre: e.target.value }))}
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
              {gameData.genres.map(genre => (
                <span key={genre} className={styles.genreTag}>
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
          
          <button type="submit" className={styles.submitButton}>
            {createGameMutation.isPending ? 'Creating Game...' : 'Create Game with Requirements'}
          </button>
        </form>
        
        {/* Requirements Form */}
        <form onSubmit={handleSubmitRequirements} className={styles.requirementsForm}>
          <h2 className={styles.formTitle}>Minimum Requirements</h2>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Operating System (Optional)</label>
            <input
              type="text"
              name="os"
              value={minimumRequirements.os}
              onChange={handleRequirementsChange}
              className={styles.input}
              placeholder="e.g., Windows 10 64-bit"
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>RAM (GB)</label>
            <input
              type="text"
              name="ram"
              value={minimumRequirements.ram}
              onChange={handleRequirementsChange}
              className={styles.input}
              placeholder="e.g., 8"
              required
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Storage (GB)</label>
            <input
              type="text"
              name="storage"
              value={minimumRequirements.storage}
              onChange={handleRequirementsChange}
              className={styles.input}
              placeholder="e.g., 50"
              required
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>CPU</label>
            <input
              type="text"
              placeholder="Search CPUs (e.g. i7, Ryzen 5)"
              className={styles.input}
              value={minCpuSearch}
              onChange={(e) => setMinCpuSearch(e.target.value)}
            />
            <select
              name="cpu"
              value={minimumRequirements.cpu}
              onChange={handleRequirementsChange}
              className={styles.select}
              required
              size={Math.min(5, filteredMinCpuOptions.length + 1)}
            >
              <option value="">Select CPU</option>
              {filteredMinCpuOptions.map((cpu, index) => (
                <option key={index} value={cpu.name}>{cpu.name}</option>
              ))}
            </select>
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>GPU</label>
            <input
              type="text"
              placeholder="Search GPUs (e.g. RTX, RX)"
              className={styles.input}
              value={minGpuSearch}
              onChange={(e) => setMinGpuSearch(e.target.value)}
            />
            <select
              name="gpu"
              value={minimumRequirements.gpu}
              onChange={handleRequirementsChange}
              className={styles.select}
              required
              size={Math.min(5, filteredMinGpuOptions.length + 1)}
            >
              <option value="">Select GPU</option>
              {filteredMinGpuOptions.map((gpu, index) => (
                <option key={index} value={gpu.name}>{gpu.name}</option>
              ))}
            </select>
          </div>
          
          <button type="submit" className={styles.submitButton} disabled>
            Part of Game Creation
          </button>
        </form>

        {/* Recommended Requirements Form */}
        <form onSubmit={handleSubmitRecommendedRequirements} className={styles.requirementsForm}>
          <h2 className={styles.formTitle}>Recommended Requirements</h2>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Operating System (Optional)</label>
            <input
              type="text"
              name="os"
              value={recommendedRequirements.os}
              onChange={handleRecommendedRequirementsChange}
              className={styles.input}
              placeholder="e.g., Windows 10 64-bit"
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>RAM (GB)</label>
            <input
              type="text"
              name="ram"
              value={recommendedRequirements.ram}
              onChange={handleRecommendedRequirementsChange}
              className={styles.input}
              placeholder="e.g., 16"
              required
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Storage (GB)</label>
            <input
              type="text"
              name="storage"
              value={recommendedRequirements.storage}
              onChange={handleRecommendedRequirementsChange}
              className={styles.input}
              placeholder="e.g., 100"
              required
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>CPU</label>
            <input
              type="text"
              placeholder="Search CPUs (e.g. i7, Ryzen 5)"
              className={styles.input}
              value={recCpuSearch}
              onChange={(e) => setRecCpuSearch(e.target.value)}
            />
            <select
              name="cpu"
              value={recommendedRequirements.cpu}
              onChange={handleRecommendedRequirementsChange}
              className={styles.select}
              required
              size={Math.min(5, filteredRecCpuOptions.length + 1)}
            >
              <option value="">Select CPU</option>
              {filteredRecCpuOptions.map((cpu, index) => (
                <option key={index} value={cpu.name}>{cpu.name}</option>
              ))}
            </select>
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>GPU</label>
            <input
              type="text"
              placeholder="Search GPUs (e.g. RTX, RX)"
              className={styles.input}
              value={recGpuSearch}
              onChange={(e) => setRecGpuSearch(e.target.value)}
            />
            <select
              name="gpu"
              value={recommendedRequirements.gpu}
              onChange={handleRecommendedRequirementsChange}
              className={styles.select}
              required
              size={Math.min(5, filteredRecGpuOptions.length + 1)}
            >
              <option value="">Select GPU</option>
              {filteredRecGpuOptions.map((gpu, index) => (
                <option key={index} value={gpu.name}>{gpu.name}</option>
              ))}
            </select>
          </div>
          
          <button type="submit" className={styles.submitButton} disabled>
            Part of Game Creation
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminPage;