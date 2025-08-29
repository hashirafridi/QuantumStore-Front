import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Home.module.css';
import { useMostPopularGames } from '../lib/gamesApi';
import { useLibraryGames } from '../lib/libraryApi';
import { formatDate } from '../utils/formatDate';
import { navigateToGameDetails } from '../utils/navigateToGameDetails';

const Home = () => {
  const { data: popularData = {}, isLoading, isError } = useMostPopularGames();
  const popularGames = popularData.data;
  const { data: libraryData = {}, isLoading: isLibraryLoading, isError: isLibraryError } = useLibraryGames();
  const libraryGames = libraryData.data;
  return (
    <main className={styles.mains}>
      <section className={styles.intro}>
        <div className={styles.intro_card} style={{ backgroundImage: "url('/banner-bg.jpg')" }}>
          <div className={styles.intro_cardtext}>
            <h4>Welcome to Quantum Store</h4>
            <h1><em>BROWSE</em> OUR POPULAR <br /> GAMES HERE</h1>
            <div>  <Link to="/browse">Browse Now</Link></div>
          </div>
        </div>
      </section>

      <section className={styles.mostPopular}>
        <div className={styles.popular}>
          <h1>Most <em> popular</em> Right now</h1>
          <div className={styles.cardSection}>
            {isLoading && <div>Loading...</div>}
            {isError && <div>Error loading games.</div>}
            {popularGames && popularGames.length > 0 && popularGames.map((game, index) => (
              <div
                key={game.id || index}
                className={styles.popularCard}
                style={{ cursor: 'pointer' }}
                onClick={() => navigateToGameDetails(game.id || game._id)}
              >
                <img src={game.profilePicture} alt={game.name} />
                <div className={styles.cardtext}>
                  <div>
                    <h3>{game.name}</h3>
                    <h4>{game.developers ? game.developers?.[0] : 'Unknown Developer'}</h4>
                  </div>
                  <ul className="popularFlex">
                    <li style={{ marginRight: 'auto', listStyle: 'none'}}>
                      <i className="fas fa-star" style={{ color: 'palevioletred' }}></i> {game.ratingsAverage}
                    </li>
                    <li style={{ marginLeft: 'auto', listStyle: 'none' }}>
                      <i className="fas fa-download" style={{ color: 'palevioletred'}}></i> {game.downloads}
                    </li>
                  </ul>
                </div>
              </div>
            ))}
          </div>
          <div className={styles.discoverbtn}>
            <Link to="/browse">Discover Popular</Link>
          </div>
        </div>
      </section>

      <section className={styles.gamingLibrary}>
        <div className={styles.library}>
          <h1><em>Your Gaming</em> Library</h1>
          <div className={styles.libraryList}>
            {isLibraryLoading && <div>Loading...</div>}
            {isLibraryError && <div>Error loading library games.</div>}
            {libraryGames && libraryGames.length > 0 && libraryGames.map((game, index) => (
              <div
                key={game.id || index}
                className={styles.librarycard}
              >
                <img src={game.profilePicture} alt={game.name} />
                <h3>{game.name} <br /><em>{game.developers ? game.developers : 'Unknown Developer'}</em></h3>
                <h3>Date Added <br /><em>{formatDate(game.dateAdded)}</em></h3>
                <h3>Status <br /><em>{game.status || 'N/A'}</em></h3>
                <Link
                  to={`/details/${game.id || game._id}`}
                  style={{ cursor: 'pointer' }}
                >
                  Download
                </Link>
              </div>
            ))}
          </div>
          <div className={styles.librarybtn}>
            <Link to="/profile">View Your Library</Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home; 