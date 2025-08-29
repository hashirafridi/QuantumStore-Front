import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import styles from './Details.module.css';
import CompatibilityTest from './CompatibilityTest';
import { useGameDetails, useMostPopularGames, downloadGame } from '../lib/gamesApi';
import { createReview, getAllReviews } from '../lib/gamesApi';
import { navigateToGameDetails } from '../utils/navigateToGameDetails';
import { addGameToLibrary, markGameAsDownloaded } from '../lib/libraryApi';
import { toast } from 'react-toastify';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Details = () => {
  const { gameId } = useParams();
  const [showTestModal, setShowTestModal] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState('');
  const [rating, setRating] = useState(5);
  const { data: game = {}, isLoading, isError } = useGameDetails(gameId);
  const { data: similarGames = {}, isLoading: isLoadingSimilar, isError: isErrorSimilar } = useMostPopularGames();

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await getAllReviews({ gameId });
        setReviews(response.data);
      } catch (err) {
        toast.error('Failed to load reviews');
      }
    };
    fetchReviews();
  }, [gameId]);
  if (isLoading) return <div>Loading...</div>;
  if (isError || !game.data) return <div>Error loading game details.</div>;
  const gameData = game.data;

  const handleDownload = async () => {
    try {
      await markGameAsDownloaded({ gameId });
    } catch (err) {
      toast.error('Failed to mark as downloaded');
    }
    try {
      toast.info('Your game download is started...');
      const response = await downloadGame({ id: gameId });
      if (!response.ok) {
        throw new Error('Game file not available');
      }
      const disposition = response.headers.get('Content-Disposition');
      let filename = 'game-download';
      if (disposition && disposition.indexOf('filename=') !== -1) {
        filename = disposition.split('filename=')[1].replace(/['\"]/g, '').trim();
      } else if (gameData && gameData.name) {
        filename = gameData.name.replace(/[^a-zA-Z0-9-_\.]/g, '_') + '.zip';
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error('Failed to download game: ' + (err.message || err));
    }
  };

  const handleAddToLibrary = async () => {
    try {
      await addGameToLibrary({ gameId });
      toast.success('Game added to your library!');
    } catch (err) {
      toast.error('Game already exist in the library ');
    }
  };

  const handleAddReview = async () => {
    if (!newReview.trim()) {
      toast.error('Please enter a review');
      return;
    }
    try {
      await createReview({ gameId, review: newReview, rating });
      toast.success('Review added successfully!');
      setNewReview('');
      setRating(5);
      const response = await getAllReviews({ gameId });
      setReviews(response.data);
    } catch (err) {
      console.log(err);
      toast.error('Failed to add review');
    }
  };

  return (
    <main>
      <ToastContainer position="top-right" autoClose={1500} />
      <section className={styles.gameInfo}>
        <div className={styles.detailBanner}>
          <div className={styles.detailLogo}>
            <img src={gameData.profilePicture} alt="Game" />
            <div className={styles.detailText}>
              <h2>{gameData.name}<br /> <em>{gameData.developers}</em></h2>
              <nav className={styles.detailTextIcon}>
                <h5><i className="fas fa-star"></i>{gameData.ratingsAverage}</h5>
                <h5><i className="fas fa-download"></i>{gameData.downloads}</h5>
              </nav>
            </div>
            <button className={styles.detailBtn} onClick={handleDownload}>Download</button>
          </div>

          <div className={styles.description}>
            <p>{gameData.description}</p>
          </div>

          <div className={styles.gameImgs}>
            <div className={styles.trailerCategory}>
              <div className={styles.trailer}>
                <iframe
                  frameBorder="0"
                  scrolling="no"
                  marginHeight="0"
                  marginWidth="0"
                  width="450"
                  height="315"
                  type="text/html"
                  src={gameData.video || "Video is not available at this moment"}
                  title="Game Trailer"
                ></iframe>
              </div>
              <div className={styles.category}>
                <ul>
                  {Array.isArray(gameData.genre) && gameData.genre.map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className={styles.gamePics}>
              {Array.isArray(gameData.pictures) && gameData.pictures.map((pic, i) => (
                <img key={i} src={pic} alt={`Game screenshot ${i + 1}`} />
              ))}
            </div>
            <button className={`${styles.detailBtn} ${styles.detailBtn2}`} onClick={handleDownload}>Download</button>
          </div>
        </div>
      </section>

      <section className={styles.systemRequirements}>
        <div className={styles.requirements}>
          <div className={styles.requirementsHeader}>
            <button className={styles.addToLibraryBtn} onClick={handleAddToLibrary}>
              <i className="fas fa-plus"></i> Add to Library
            </button>
            <h1 className={styles.requirementsTitle}>Can I <em>RUN</em> it?</h1>
            <button 
              className={styles.runTestButton}
              onClick={() => setShowTestModal(true)}
            >
              <i className="fas fa-tachometer-alt"></i> Run Compatibility Test
            </button>
          </div>
          <div className={styles.reqList}>
            <div className={styles.minReq}>
              <h2>Minimum Requirements</h2>
              <ul>
                <li><em>CPU:</em> {gameData.minimumReq?.cpu}</li>
                <li><em>GPU:</em> {gameData.minimumReq?.gpu}</li>
                <li><em>RAM:</em> {gameData.minimumReq?.ram}</li>
                <li><em>Total Space:</em> {gameData.minimumReq?.storage}</li>
                <li><em>OS:</em> win 10/ ios/ linux</li>
              </ul>
            </div>
            <div className={styles.recc}>
              <h2>Recommended</h2>
              <ul>
                <li><em>CPU:</em> {gameData.recommendedReq?.cpu}</li>
                <li><em>GPU:</em> {gameData.recommendedReq?.gpu}</li>
                <li><em>RAM:</em> {gameData.recommendedReq?.ram}</li>
                <li><em>Total Space:</em> {gameData.recommendedReq?.storage}</li>
                <li><em>OS:</em> win 10/ ios/ linux</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* New Reviews Section */}
      <section className={styles.reviewsSection}>
        <div className={styles.reviewsContainer}>
          <h1>Game <em>Reviews</em></h1>
          
          <div className={styles.addReviewForm}>
            <h3>Add Your Review</h3>
            <textarea
              value={newReview}
              onChange={(e) => setNewReview(e.target.value)}
              placeholder="Share your thoughts about this game..."
              className={styles.reviewInput}
            />
            <div className={styles.ratingInput}>
              <label>Rating:</label>
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                {[1, 2, 3, 4, 5].map((num) => (
                  <option key={num} value={num}>{num} Star{num !== 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
            <button onClick={handleAddReview} className={styles.submitReviewBtn}>
              Submit Review
            </button>
          </div>

          <div className={styles.reviewsList} style={{ maxHeight: '320px', overflowY: 'auto' }}>
            {reviews.length === 0 ? (
              <p className={styles.noReviews}>No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((review) => (
                <div key={review._id} className={styles.reviewCard}>
                  <div className={styles.reviewHeader}>
                    <img 
                      src={review.user.photo || '/default-avatar.png'} 
                      alt={review.user.name} 
                      className={styles.reviewerAvatar}
                    />
                    <div>
                      <h4>{review.user.name}</h4>
                      <div className={styles.reviewRating}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span 
                            key={i} 
                            className={i < review.rating ? styles.starFilled : styles.starEmpty}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className={styles.reviewText}>{review.review}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className={styles.similarGames}>
        <div className={styles.similarGamesContainer}>
          <h1>Similar <em>Games</em></h1>
          <div className={styles.similarGamesList}>
            {isLoadingSimilar && <div>Loading...</div>}
            {isErrorSimilar && <div>Error loading similar games.</div>}
            {similarGames.data && similarGames.data.length > 0 && similarGames.data.map((simGame, index) => (
              <div
                key={simGame._id || index}
                className={styles.similarCard}
                style={{ cursor: 'pointer' }}
                onClick={() => navigateToGameDetails(simGame._id || simGame.id)}
              >
                <img src={simGame.profilePicture} alt={`Similar game ${index}`} />
                <h2>{simGame.name}<br /> <em>{simGame.developers}</em></h2>
              </div>
            ))}
          </div>
        </div>
        {showTestModal && (
          <CompatibilityTest 
            gameId={gameId}
            onClose={() => setShowTestModal(false)}
            onCheck={(result) => setTestResult(result)}
          />
        )}
      </section>
    </main>
  );
};

export default Details;