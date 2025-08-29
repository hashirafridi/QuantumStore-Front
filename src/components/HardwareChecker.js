import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import styles from './HardwareChecker.module.css';
import hardwareData from '../data/hardwareOptions.json';
import { useSystemDetails } from '../lib/gamesApi';
import { recommendGames } from '../lib/AiApi';

const HardwareChecker = () => {
  const [formData, setFormData] = useState({
    cpu: '',
    gpu: '',
    ram: '8',
    storage: '256',
    os: 'windows10'
  });
  const [cpuSearch, setCpuSearch] = useState('');
  const [gpuSearch, setGpuSearch] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [systemScore, setSystemScore] = useState(null);
  const [error, setError] = useState(null);

  const { data: systemDetails, isLoading: isSystemLoading, refetch: fetchSystemDetails } = useSystemDetails();

  // Process hardware data with search filtering
  const filteredCpuOptions = useMemo(() => {
    const cpus = Object.entries(hardwareData.cpu)
      .map(([name, score]) => ({ name, score }))
      .sort((a, b) => b.score - a.score);
    return cpuSearch 
      ? cpus.filter(cpu => 
          cpu.name.toLowerCase().includes(cpuSearch.toLowerCase())
        )
      : cpus;
  }, [cpuSearch]);

  const filteredGpuOptions = useMemo(() => {
    const gpus = Object.entries(hardwareData.gpu)
      .map(([name, score]) => ({ name, score }))
      .sort((a, b) => b.score - a.score);
    
    return gpuSearch 
      ? gpus.filter(gpu => 
          gpu.name.toLowerCase().includes(gpuSearch.toLowerCase())
        )
      : gpus;
  }, [gpuSearch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckMyHardware = () => {
    fetchSystemDetails();
  };

  // Auto-fill form when system details are fetched
  useEffect(() => {
    if (systemDetails && systemDetails.data) {
      const details = systemDetails.data;
      
      const getRamOption = (memoryGB) => {
        if (memoryGB <= 4) return '4';
        if (memoryGB <= 8) return '8';
        if (memoryGB <= 16) return '16';
        if (memoryGB <= 32) return '32';
        return '64';
      };
      
      const getStorageOption = (diskGB) => {
        if (diskGB <= 128) return '128';
        if (diskGB <= 256) return '256';
        if (diskGB <= 512) return '512';
        if (diskGB <= 1000) return '1000';
        return '2000';
      };
      
      setCpuSearch(details.cpu || '');
      setGpuSearch(details.gpu || '');
      
      setFormData(prev => ({
        ...prev,
        cpu: details.cpu || '',
        gpu: details.gpu || '',
        ram: getRamOption(details.memory),
        storage: getStorageOption(details.disk),
        os: details.os ? details.os.toLowerCase().includes('windows 11') ? 'windows11' : 'windows10' : 'windows10'
      }));
    }
  }, [systemDetails]);

  const calculateSystemScore = () => {
    const cpuScore = hardwareData.cpu[formData.cpu] || 0;
    const gpuScore = hardwareData.gpu[formData.gpu] || 0;
    const ramScore = parseInt(formData.ram) * 2;
    const storageScore = formData.storage === '2000' ? 100 : parseInt(formData.storage) / 20;
    
    return Math.round(
      (cpuScore * 0.4) +
      (gpuScore * 0.4) +
      (ramScore * 0.1) +
      (storageScore * 0.1)
    );
  };

  const getCompatibilityLevel = (gameScore) => {
    const difference = systemScore - gameScore;
    
    if (difference >= 30) return { text: 'Perfect', class: 'perfect' };
    if (difference >= 20) return { text: 'Excellent', class: 'excellent' };
    if (difference >= 10) return { text: 'Great', class: 'great' };
    if (difference >= 0) return { text: 'Good', class: 'good' };
    if (difference >= -10) return { text: 'Fair', class: 'fair' };
    if (difference >= -20) return { text: 'Minimum', class: 'minimum' };
    return { text: 'Poor', class: 'poor' };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      const calculatedScore = calculateSystemScore();
      setSystemScore(calculatedScore);

      // Call real API
      const { cpu, gpu, ram, storage } = formData;
      const apiResponse = await recommendGames({ cpu, gpu, ram, storage });
      const recommendedGames = Array.isArray(apiResponse.data) ? apiResponse.data : [];
      
      // Process API response
      const recommendations = recommendedGames.map(game => {
        // Note: In production, gameScore should come from backend
        const gameScore = Math.floor(Math.random() * 40) + 60; // Temporary until backend provides this
        const compatibility = getCompatibilityLevel(gameScore);
        
        return {
          id: game.id,
          name: game.name,
          genre: game.genre,
          compatibility: compatibility.text,
          compatibilityClass: compatibility.class,
          rating: game.ratingsAverage ? game.ratingsAverage.toFixed(1) : '4.0',
          profilePicture: game.profilePicture || `https://via.placeholder.com/300x200?text=${encodeURIComponent(game.name)}`
        };
      }).sort((a, b) => b.rating - a.rating);

      setRecommendations(recommendations);
    } catch (err) {
      setError(err.message || 'Failed to get recommendations');
      console.error('Recommendation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.hardwarePage}>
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

      <div className={styles.hardwareContainer}>
        <div className={styles.logo}>
          <h1>QUANTUM STORE</h1>
          <h2>HARDWARE CHECKER</h2>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        {systemScore && (
          <div className={styles.systemScore}>
            <h3>Your System Score: <span>{systemScore}</span></h3>
            <p>Higher scores mean better performance with demanding games</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.hardwareForm}>
          {/* CPU Select with Search */}
          <div className={styles.inputGroup}>
            <label htmlFor="cpu">Processor (CPU)</label>
            <input
              type="text"
              placeholder="Search CPUs (e.g. i7, Ryzen 5)"
              className={styles.searchInput}
              value={cpuSearch}
              onChange={(e) => setCpuSearch(e.target.value)}
            />
            <div className={styles.selectWrapper}>
              <select 
                id="cpu" 
                name="cpu" 
                value={formData.cpu}
                onChange={handleChange}
                required
                size={Math.min(5, filteredCpuOptions.length + 1)}
              >
                <option value="">Select your CPU</option>
                {filteredCpuOptions.map((cpu, index) => (
                  <option key={index} value={cpu.name}>
                    {cpu.name} 
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* GPU Select with Search */}
          <div className={styles.inputGroup}>
            <label htmlFor="gpu">Graphics Card (GPU)</label>
            <input
              type="text"
              placeholder="Search GPUs (e.g. RTX, RX)"
              className={styles.searchInput}
              value={gpuSearch}
              onChange={(e) => setGpuSearch(e.target.value)}
            />
            <div className={styles.selectWrapper}>
              <select 
                id="gpu" 
                name="gpu" 
                value={formData.gpu}
                onChange={handleChange}
                required
                size={Math.min(5, filteredGpuOptions.length + 1)}
              >
                <option value="">Select your GPU</option>
                {filteredGpuOptions.map((gpu, index) => (
                  <option key={index} value={gpu.name}>
                    {gpu.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="ram">System Memory (RAM)</label>
            <select 
              id="ram" 
              name="ram" 
              value={formData.ram}
              onChange={handleChange}
              required
            >
              <option value="4">4GB</option>
              <option value="8">8GB</option>
              <option value="16">16GB</option>
              <option value="32">32GB</option>
              <option value="64">64GB+</option>
            </select>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="storage">Storage Space</label>
            <select 
              id="storage" 
              name="storage" 
              value={formData.storage}
              onChange={handleChange}
              required
            >
              <option value="128">128GB</option>
              <option value="256">256GB</option>
              <option value="512">512GB</option>
              <option value="1000">1TB</option>
              <option value="2000">2TB+</option>
            </select>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="os">Operating System</label>
            <select 
              id="os" 
              name="os" 
              value={formData.os}
              onChange={handleChange}
              required
            >
              <option value="windows10">Windows 10</option>
              <option value="windows11">Windows 11</option>
              <option value="linux">Linux</option>
              <option value="macos">MacOS</option>
            </select>
          </div>

          <button 
            type="button" 
            className={styles.checkBtn} 
            onClick={handleCheckMyHardware}
            disabled={isSystemLoading}
          >
            {isSystemLoading ? (
              <>
                <span className={styles.spinner}></span>
                Detecting Hardware...
              </>
            ) : (
              'Check My Hardware'
            )}
          </button>

          <button type="submit" className={styles.checkBtn} disabled={isLoading}>
            {isLoading ? (
              <>
                <span className={styles.spinner}></span>
                Analyzing...
              </>
            ) : (
              'Recommend Games For Your System'
            )}
          </button>
        </form>

        {recommendations.length > 0 && (
          <div className={styles.results}>
            <h3>Recommended Games For Your System</h3>
            <div className={styles.gamesGrid}>
              {recommendations.map(game => (
                <div key={game.id} className={styles.gameCard}>
                  <div 
                    className={styles.gameImage} 
                    style={{ backgroundImage: `url(${game.profilePicture})` }} 
                  />
                  <div className={styles.gameInfo}>
                    <h4>{game.name}</h4>
                    <div className={styles.gameMeta}>
                      <span className={styles.genre}>{game.genre[0]}</span>
                      <span className={styles.rating}>
                        {'★'.repeat(Math.floor(parseFloat(game.rating)))}
                        {'☆'.repeat(5 - Math.floor(parseFloat(game.rating)))}
                        <span>{game.rating}</span>
                      </span>
                    </div>
                    <div className={styles.compatibility}>
                      <span className={styles[game.compatibilityClass]}>
                        {game.compatibility}
                      </span>
                    </div>
                    <Link to={`/details/${game.id}`} className={styles.viewBtn}>
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HardwareChecker;