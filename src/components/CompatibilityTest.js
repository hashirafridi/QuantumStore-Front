import React, { useState, useMemo } from 'react';
import styles from './Details.module.css';
import hardwareData from '../data/hardwareOptions.json';
import { checkGameCompatibility } from '../lib/AiApi'; // Import the API function

const CompatibilityTest = ({ gameId, onClose }) => {
  const [specs, setSpecs] = useState({
    cpu: '',
    gpu: '',
    ram: '',
    storage: '',
    os: 'windows10'
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cpuSearch, setCpuSearch] = useState('');
  const [gpuSearch, setGpuSearch] = useState('');

  // Process CPU and GPU options from JSON with search filtering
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
    setSpecs(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const { cpu, gpu, ram, storage } = specs;
      const response = await checkGameCompatibility(gameId, { cpu, gpu, ram, storage });
      const data = response.data || {};
      if (!data || typeof data.result !== 'string') {
        setError('Unexpected response from server.');
        setResult(null);
        return;
      }
      setResult({
        compatible: !data.result.includes('❌'),
        message: data.result,
        game: data.game || '',
        upgradeSuggestions: Array.isArray(data.upgradeSuggestions) ? data.upgradeSuggestions : []
      });
    } catch (err) {
      setError(err.message || 'Failed to check compatibility');
      console.error('Compatibility check error:', err);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent} style={{ width: '700px', maxHeight: '80vh' }}>
        <button className={styles.closeButton} onClick={onClose}>
          &times;
        </button>
        <h2>System Compatibility Test</h2>
        
        {error && <div className={styles.error}>{error}</div>}
        
        {!result ? (
          <form onSubmit={handleSubmit} className={styles.compatibilityForm}>
            {/* CPU Select with Search */}
            <div className={styles.inputGroup}>
              <label>Processor (CPU)</label>
              <input
                type="text"
                placeholder="Search CPUs (e.g. i7, Ryzen 5)"
                className={styles.searchInput}
                value={cpuSearch}
                onChange={(e) => setCpuSearch(e.target.value)}
              />
              <div className={styles.selectWrapper}>
                <select
                  name="cpu"
                  value={specs.cpu}
                  onChange={handleChange}
                  required
                  size={filteredCpuOptions.length > 5 ? 5 : filteredCpuOptions.length}
                >
                  <option value="">Select your CPU</option>
                  {filteredCpuOptions.map((cpu, index) => (
                    <option key={index} value={cpu.name}>
                      {cpu.name} (Score: {cpu.score})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            {/* GPU Select with Search */}
            <div className={styles.inputGroup}>
              <label>Graphics Card (GPU)</label>
              <input
                type="text"
                placeholder="Search GPUs (e.g. RTX, RX)"
                className={styles.searchInput}
                value={gpuSearch}
                onChange={(e) => setGpuSearch(e.target.value)}
              />
              <div className={styles.selectWrapper}>
                <select
                  name="gpu"
                  value={specs.gpu}
                  onChange={handleChange}
                  required
                  size={filteredGpuOptions.length > 5 ? 5 : filteredGpuOptions.length}
                >
                  <option value="">Select your GPU</option>
                  {filteredGpuOptions.map((gpu, index) => (
                    <option key={index} value={gpu.name}>
                      {gpu.name} (Score: {gpu.score})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className={styles.inputGroup}>
              <label>RAM (GB)</label>
              <select name="ram" value={specs.ram} onChange={handleChange} required>
                <option value="">Select RAM</option>
                <option value="4">4GB</option>
                <option value="8">8GB</option>
                <option value="16">16GB</option>
                <option value="32">32GB</option>
                <option value="64">64GB+</option>
              </select>
            </div>
            
            <div className={styles.inputGroup}>
              <label>Storage Space</label>
              <select name="storage" value={specs.storage} onChange={handleChange} required>
                <option value="">Select Storage</option>
                <option value="128">128GB</option>
                <option value="256">256GB</option>
                <option value="512">512GB</option>
                <option value="1000">1TB</option>
                <option value="2000">2TB+</option>
              </select>
            </div>
            
            <div className={styles.inputGroup}>
              <label>Operating System</label>
              <select name="os" value={specs.os} onChange={handleChange} required>
                <option value="windows10">Windows 10</option>
                <option value="windows11">Windows 11</option>
                <option value="linux">Linux</option>
                <option value="macos">MacOS</option>
              </select>
            </div>
            
            <button 
              type="submit" 
              className={styles.checkButton}
              disabled={loading}
            >
              {loading ? 'Checking...' : 'Check Compatibility'}
            </button>
          </form>
        ) : (
          <div className={styles.resultContainer}>
            {result.game && (
              <h4 className={styles.gameName}>Game: {result.game}</h4>
            )}
            <h3 className={result.compatible ? styles.success : styles.warning}>
              {result.message}
            </h3>
            {result.upgradeSuggestions.length > 0 && (
              <div className={styles.suggestions}>
                <h4>Upgrade Suggestions:</h4>
                <ul>
                  {result.upgradeSuggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}
            <button 
              className={styles.tryAgainButton}
              onClick={() => setResult(null)}
            >
              Test Another Configuration
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompatibilityTest;