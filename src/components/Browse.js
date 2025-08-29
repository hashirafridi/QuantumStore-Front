import React, { useState, useEffect, useRef } from 'react';
import styles from './Browse.module.css';
import { useFeaturedGames, useTopDownloads, useGamesByPlatform, useAllGames, useFilteredGames } from '../lib/gamesApi';
import { navigateToGameDetails } from '../utils/navigateToGameDetails';

const Browse = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState({
    genre: '',
    platform: '',
    year: '',
    minRating: '',
    maxRating: ''
  });
  const [activeFilters, setActiveFilters] = useState({});
  
  const searchRef = useRef(null);
  const modalRef = useRef(null);
  
  const { data: featuredGames = [], isLoading: isLoadingFeatured } = useFeaturedGames();  
  const { data: topDownloads = [], isLoading: isLoadingTop } = useTopDownloads();
  const { data: pcGames = [], isLoading: isLoadingPC } = useGamesByPlatform('pc');
  const { data: consoleGames = [], isLoading: isLoadingConsole } = useGamesByPlatform('console');
  const { data: mobileGames = [], isLoading: isLoadingMobile } = useGamesByPlatform('mobile');
  const { data: allGames = [], isLoading: isLoadingAllGames } = useAllGames();  
  // Use filtered games hook - only for filters, not search
  const { data: filteredGames = [], isLoading: isLoadingFiltered } = useFilteredGames(activeFilters);

  // Filter options
  const genreOptions = ['Action', 'Adventure', 'RPG', 'Strategy', 'Sports', 'Racing', 'Puzzle', 'Horror', 'FPS', 'MOBA'];
  const platformOptions = ['PC', 'Console', 'Mobile'];
  const yearOptions = Array.from({ length: 25 }, (_, i) => 2024 - i);

  // Determine which data to show based on filters (not search)
  const hasActiveFilters = Object.keys(activeFilters).length > 0;
  const displayGames = hasActiveFilters ? filteredGames : allGames;
  const isLoadingDisplay = hasActiveFilters ? isLoadingFiltered : isLoadingAllGames;

  // Handle click outside search to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchDropdown(false);
      }
      if (modalRef.current && !modalRef.current.contains(event.target) && showFilterModal) {
        setShowFilterModal(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showFilterModal]);

  // Local search for instant results (doesn't affect main display)
  useEffect(() => {
    if (searchQuery.trim() && allGames.data) {
      const query = searchQuery.toLowerCase();
      const results = allGames.data.filter(game => 
        game.name.toLowerCase().includes(query) ||
        (Array.isArray(game.genre) ? 
          game.genre.some(g => g.toLowerCase().includes(query)) : 
          game.genre.toLowerCase().includes(query))
      ).slice(0, 5); // Show top 5 matches
      
      setSearchResults(results);
      setShowSearchDropdown(true);
    } else {
      setSearchResults([]);
      setShowSearchDropdown(false);
    }
  }, [searchQuery, allGames.data]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleSearchFocus = () => {
    if (searchQuery.trim()) {
      setShowSearchDropdown(true);
    }
  };

  const handleResultClick = (gameId) => {
    navigateToGameDetails(gameId);
    setShowSearchDropdown(false);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const handleApplyFilters = () => {
    // Remove empty filters
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([_, value]) => value !== '')
    );
    
    setActiveFilters(cleanFilters);
    setShowFilterModal(false);
  };

  const handleClearFilters = () => {
    setFilters({
      genre: '',
      platform: '',
      year: '',
      minRating: '',
      maxRating: ''
    });
    setActiveFilters({});
  };

  const hasActiveFilterBadge = Object.values(filters).some(value => value !== '');

  return (
    <div className={styles.browsePage}>
      {/* Search Bar - independent from main content */}
      <div className={styles.searchContainer} ref={searchRef}>
        <div className={styles.searchBox}>
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search games, genres, or developers..."
            value={searchQuery}
            onChange={handleSearchChange}
            onFocus={handleSearchFocus}
          />
          {showSearchDropdown && (
            <div className={styles.searchResults}>
              {searchResults.length > 0 ? (
                searchResults.map(game => (
                  <div
                    key={game._id}
                    className={styles.resultItem}
                    onClick={() => handleResultClick(game.id)}
                  > 
                    <img src={game.profilePicture} alt={game.name} />
                    <div className={styles.resultInfo}>
                      <h4>{game.name}</h4>
                      <p>{Array.isArray(game.genre) ? game.genre[0] : game.genre}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className={styles.resultItem}>
                  <p>No games found</p>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Filter Button */}
        <button 
          className={`${styles.filterButton} ${hasActiveFilterBadge ? styles.active : ''}`}
          onClick={() => setShowFilterModal(true)}
        >
          <i className="fas fa-filter"></i>
          Filters
          {hasActiveFilterBadge && <span className={styles.filterBadge}></span>}
        </button>
      </div>

      {/* Filter Modal - fixed to properly show/hide */}
      {showFilterModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.filterModal} ref={modalRef}>
            <div className={styles.modalHeader}>
              <h2>Filter Games</h2>
              <button 
                className={styles.closeButton}
                onClick={() => setShowFilterModal(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className={styles.filterContent}>
              <div className={styles.filterGroup}>
                <label>Genre</label>
                <select 
                  value={filters.genre} 
                  onChange={(e) => handleFilterChange('genre', e.target.value)}
                >
                  <option value="">All Genres</option>
                  {genreOptions.map(genre => (
                    <option key={genre} value={genre}>{genre}</option>
                  ))}
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label>Platform</label>
                <select 
                  value={filters.platform} 
                  onChange={(e) => handleFilterChange('platform', e.target.value)}
                >
                  <option value="">All Platforms</option>
                  {platformOptions.map(platform => (
                    <option key={platform} value={platform}>{platform}</option>
                  ))}
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label>Year</label>
                <select 
                  value={filters.year} 
                  onChange={(e) => handleFilterChange('year', e.target.value)}
                >
                  <option value="">All Years</option>
                  {yearOptions.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label>Rating Range</label>
                <div className={styles.ratingRange}>
                  <input
                    type="number"
                    placeholder="Min"
                    min="0"
                    max="5"
                    step="0.1"
                    value={filters.minRating}
                    onChange={(e) => handleFilterChange('minRating', e.target.value)}
                  />
                  <span>to</span>
                  <input
                    type="number"
                    placeholder="Max"
                    min="0"
                    max="5"
                    step="0.1"
                    value={filters.maxRating}
                    onChange={(e) => handleFilterChange('maxRating', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button className={styles.clearButton} onClick={handleClearFilters}>
                Clear All
              </button>
              <button className={styles.applyButton} onClick={handleApplyFilters}>
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* All Games Section - independent from search */}
      <div className={styles.allGamesSection}>
        <h1>
          {hasActiveFilters ? 'Filtered' : 'All'} <em>Games</em>
        </h1>
        <div className={styles.allGamesGrid}>
          {isLoadingDisplay && (
            <div className={styles.loadingMessage}>
              <p>Loading games...</p>
            </div>
          )}
          {displayGames.data && displayGames.data.length > 0 ? (
            displayGames.data.map((game, index) => (
              <div
                key={game._id || index}
                className={styles.allGamesCard}
                style={{ cursor: 'pointer' }}
                onClick={() => navigateToGameDetails(game.id || game._id)}
              >
                <img 
                  src={game.profilePicture} 
                  alt={`${game.name}`} 
                />
                <div className={styles.allGamesInfo}>
                  <h3>{game.name}</h3>
                  <p className={styles.genre}>
                    {Array.isArray(game.genre) ? game.genre.join(', ') : game.genre}
                  </p>
                  <div className={styles.gameStats}>
                    <span><i className="fas fa-star"></i> {game.ratingsAverage || 'N/A'}</span>
                    <span><i className="fas fa-download"></i> {game.downloads || 'N/A'}</span>
                  </div>
                </div>
              </div>
            ))
          ) : !isLoadingDisplay ? (
            <div className={styles.noGamesMessage}>
              <p>
                {hasActiveFilters 
                  ? 'No games found matching your filters.' 
                  : 'No games available at the moment.'
                }
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Featured Sections */}
      <div className={styles.featuredTopGames}>
        <div className={styles.featuredGames}>
          <h1>Featured <em>Games</em></h1>
          <div className={styles.featuredCardList}>
            {isLoadingFeatured && <div>Loading...</div>}
            {featuredGames.data && featuredGames.data.length > 0 && featuredGames.data.map((game, index) => (
              <div
                key={game._id || index}
                className={styles.featuredCard}
                style={{ cursor: 'pointer' }}
                onClick={() => navigateToGameDetails(game._id)}
              >
                <img src={game.profilePicture} alt={`Featured Game ${game.name}`} />
                <div className={styles.featuredText}>
                  <h4>{game.name}<div>{Array.isArray(game.genre) ? game.genre[0] : game.genre}</div></h4>
                  <ul>
                    <li><i className="fas fa-star"></i> {game.ratingsAverage}</li>
                    <li><i className="fas fa-download"></i> {game.downloads}</li>
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.topDownload}>
          <h1>Top <em>Downloaded</em></h1>
          <div className={styles.topDownloadCardList}>
            {isLoadingTop && <div>Loading...</div>}
            {topDownloads.data && topDownloads.data.length > 0 && topDownloads.data.map((game, index) => (
              <div
                key={game._id || index}
                className={styles.topDownloadCard}
                style={{ cursor: 'default' }}
              >
                <img src={game.profilePicture} alt={`Top Downloaded Game ${game.name}`} />
                <div className={styles.topDownloadText}>
                  <h3>{game.name} <span>{Array.isArray(game.genre) ? game.genre[0] : game.genre}</span></h3>
                  <ul>
                    <li><i className="fas fa-star"></i> {game.ratingsAverage}</li>
                    <li><i className="fas fa-download"></i> {game.downloads}</li>
                  </ul>
                </div>
                <div
                  className={styles.sideDownloadIcon}
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigateToGameDetails(game._id || game.id)}
                >
                  <i className="fas fa-download"></i>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.pcGames}>
        <h1>PC <em>Games</em></h1>
        <div className={styles.pcGamesList}>
          {isLoadingPC && <div>Loading...</div>}
          {pcGames.data && pcGames.data.length > 0 && pcGames.data.map((game, index) => (
            <div
              key={game._id || index}
              className={styles.pcGamesCard}
              style={{ cursor: 'pointer' }}
              onClick={() => navigateToGameDetails(game._id)}
            >
              <img src={game.profilePicture} alt={`PC Game ${game.name}`} />
              <h2>{game.name} <em>{Array.isArray(game.genre) ? game.genre[0] : game.genre}</em></h2>
            </div>
          ))}
        </div>
      </div>

      <div className={`${styles.pcGames} ${styles.console}`}>
        <h1><em>Console</em> Games</h1>
        <div className={styles.pcGamesList}>
          {isLoadingConsole && <div>Loading...</div>}
          {consoleGames.data && consoleGames.data.length > 0 && consoleGames.data.map((game, index) => (
            <div
              key={game._id || index}
              className={styles.pcGamesCard}
              style={{ cursor: 'pointer' }}
              onClick={() => navigateToGameDetails(game._id)}
            >
              <img src={game.profilePicture} alt={`Console Game ${game.name}`} />
              <h2>{game.name} <em>{Array.isArray(game.genre) ? game.genre[0] : game.genre}</em></h2>
            </div>
          ))}
        </div>
      </div>

      <div className={`${styles.pcGames} ${styles.mobile}`}>
        <h1><em>Mobile</em> Games</h1>
        <div className={styles.pcGamesList}>
          {isLoadingMobile && <div>Loading...</div>}
          {mobileGames.data && mobileGames.data.length > 0 && mobileGames.data.map((game, index) => (
            <div
              key={game._id || index}
              className={styles.pcGamesCard}
              style={{ cursor: 'pointer' }}
              onClick={() => navigateToGameDetails(game._id)}
            >
              <img src={game.profilePicture} alt={`Mobile Game ${game.name}`} />
              <h2>{game.name} <em>{Array.isArray(game.genre) ? game.genre[0] : game.genre}</em></h2>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Browse;