import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './Profile.module.css';
import { useLibraryGames, useUserDetails, updateUserDetails, removeGameFromLibrary } from '../lib/libraryApi';
import { formatDate } from '../utils/formatDate';
import { navigateToGameDetails } from '../utils/navigateToGameDetails';
import { logoutUser } from '../lib/usersApi';
import { ToastContainer, toast } from 'react-toastify';
import { removeToken, removeUserId, removeUserData } from '../lib/auth';

const avatarOptions = [
  'avatar1.jpeg',
  'avatar2.jpeg',
  'avatar3.jpeg',
  'avatar4.jpeg',
  'avatar5.jpeg',
];

const skillLevelOptions = ['Competitive', 'Casual', 'Pro'];
const contentCreatorOptions = ['Yes', 'No', 'Occasionally'];
const favoriteGenreOptions = Array.from(new Set([
  'FPS', 'Action', 'Adventure', 'Sports', 'Racing', 'Puzzle', 'Platformer', 'Simulation', 'Open World', 'Survival', 'Stealth', 'Rogue-like', 'Visual Novel', 'MMORPG', 'MOBA', 'Fighting', 'Battle Royale', 'Survival Horror', 'Metroidvania', 'Puzzle Platformer', 'Tactical RPG', 'Turn-based Strategy', 'Real-time Strategy', 'Sandbox', 'Survival Crafting', 'Metroidvania', 'Tactical RPG', 'Turn-based Strategy', 'Real-time Strategy', 'Sandbox', 'Survival Crafting', 'Metroidvania', 'Tactical RPG', 'Turn-based Strategy', 'Real-time Strategy', 'Sandbox', 'Survival Crafting'
]));

const Profile = () => {
  const { data: libraryData = {}, isLoading: isLibraryLoading, isError: isLibraryError, refetch: refetchLibrary } = useLibraryGames();
  const libraryGames = libraryData.data;
  const { data: userData = {}, isLoading: isUserLoading, isError: isUserError, refetch: refetchUser } = useUserDetails();
  const user = userData.data || {};
  const [showEditModal, setShowEditModal] = useState(false);
  const [editProfile, setEditProfile] = useState({
    name: user.name || '',
    skillLevel: user.skillLevel || '',
    contentCreator: user.contentCreator || '',
    favoriteGenre: user.favoriteGenre || '',
    photo: user.photo || '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Update editProfile state when user data loads
  React.useEffect(() => {
    setEditProfile({
      name: user.name || '',
      skillLevel: user.skillLevel || '',
      contentCreator: user.contentCreator || '',
      favoriteGenre: user.favoriteGenre || '',
      photo: user.photo || '',
    });
  }, [user]);

  const handleEditChange = (field, value) => {
    setEditProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError('');
    try {
      await updateUserDetails(editProfile);
      setShowEditModal(false);
      refetchUser();
    } catch (err) {
      setSaveError('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      removeToken();
      removeUserId();
      removeUserData();
      toast.success('Logged out successfully!');
      setTimeout(() => {
        window.location.href = '/login';
      }, 1200);
    } catch (err) {
      toast.error('Logout failed. Please try again.');
    }
  };

  // Remove game handler
  const handleRemoveGame = async (gameId) => {
    try {
      await removeGameFromLibrary({ gameId });
      toast.success('Game removed from library!');
      refetchLibrary();
    } catch (err) {
      toast.error('Failed to remove game.');
    }
  };

  return (
    <main className={styles.mainProfile}>
      {/* Toast container for notifications */}
      <ToastContainer position="top-center" autoClose={1500} />
      <div className={styles.profileContainer}>
        <section className={styles.profileBanner}>
          <div className={styles.profileInfo}>
            <img src={user.photo || '/profile.jpg'} alt="Profile" />
            <div className={styles.profileText}>
              <h2>{user.name || 'User'}</h2>
              <p>Gaming isn't just a hobby — it's a passion.<br /> This profile reflects a commitment to quality gameplay, discovery, and connection.</p>
              <Link className={styles.editProfileBtn} onClick={() => setShowEditModal(true)}>
                Edit profile
              </Link>
            </div>
            <div className={styles.profileStatus}>
              <ul>
                <li>Skill Level : <em>{user.skillLevel || 'Casual'}</em></li>
                <li>Favorite Genre :&nbsp;<em>{user.favoriteGenre || 'Action'}</em></li>
                <li>Badge : <em>{user.badge || 'Explorer'}</em></li>
                <li>Content Creator : <em>{user.contentCreator || 'No'}</em></li>
              </ul>
            </div>
          </div>
        </section>

        {showEditModal && (
          <div className={styles.modalOverlay}>
            <div className={styles.editModal}>
              <h2>Edit Profile</h2>
              <div className={styles.editForm}>
                <label>Name
                  <input
                    type="text"
                    value={editProfile.name}
                    onChange={e => handleEditChange('name', e.target.value)}
                  />
                </label>
                <label>Skill Level
                  <select
                    value={editProfile.skillLevel}
                    onChange={e => handleEditChange('skillLevel', e.target.value)}
                  >
                    <option value="">Select</option>
                    {skillLevelOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </label>
                <label>Content Creator
                  <select
                    value={editProfile.contentCreator}
                    onChange={e => handleEditChange('contentCreator', e.target.value)}
                  >
                    <option value="">Select</option>
                    {contentCreatorOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </label>
                <label>Favorite Genre
                  <select
                    value={editProfile.favoriteGenre}
                    onChange={e => handleEditChange('favoriteGenre', e.target.value)}
                  >
                    <option value="">Select</option>
                    {favoriteGenreOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </label>
                <label>Avatar
                  <div className={styles.avatarOptions}>
                    {avatarOptions.map(avatar => (
                      <img
                        key={avatar}
                        src={`/${avatar}`}
                        alt={avatar}
                        className={editProfile.photo === `/${avatar}` ? styles.selectedAvatar : ''}
                        onClick={() => handleEditChange('photo', `/${avatar}`)}
                        style={{ cursor: 'pointer', width: 60, height: 60, borderRadius: '50%', border: editProfile.photo === `/${avatar}` ? '2px solid palevioletred' : '2px solid transparent', margin: 4 }}
                      />
                    ))}
                  </div>
                </label>
                {saveError && <div style={{ color: 'red', marginTop: 8 }}>{saveError}</div>}
                <div className={styles.editModalActions}>
                  <button onClick={() => setShowEditModal(false)} disabled={isSaving}>Cancel</button>
                  <button onClick={handleSave} disabled={isSaving}>{isSaving ? 'Saving...' : 'Save'}</button>
                </div>
              </div>
            </div>
          </div>
        )}

        <section className={styles.gamingLibrary}>
          <div className={styles.library}>
            <h1><em>Your Gaming</em> Library</h1>
            <div className={styles.libraryList}>
              {isLibraryLoading && <div>Loading...</div>}
              {isLibraryError && <div>Error loading library games.</div>}
              {libraryGames && libraryGames.length > 0 && libraryGames.map((game, index) => (
                <div key={game.id || index} className={styles.libraryCard}>
                  <img src={game.profilePicture} alt={game.name} />
                  <h3>{game.name} <br /> <em>{game.developers ? game.developers : 'Unknown Developer'}</em></h3>
                  <h3>Date Added <br /> <em>{formatDate(game.dateAdded)}</em></h3>
                  <h3>Status <br /> <em>{game.status || 'N/A'}</em></h3>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => navigateToGameDetails(game.id || game._id)}
                      disabled={game.status === 'Downloaded'}
                      style={game.status === 'Downloaded' ? { background: '#aaa', color: '#fff', cursor: 'not-allowed' } : {}}
                    >
                      {game.status === 'Downloaded' ? 'Downloaded' : 'Download'}
                    </button>
                    <button onClick={() => handleRemoveGame(game.id || game._id)} style={{ background: '#ec6090', color: 'white', border: 'none', borderRadius: '20px', padding: '0.5rem 1.2rem', cursor: 'pointer' }}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      {/* Logout Button */}
      <div style={{ display: 'flex', justifyContent: 'center', margin: '2.5rem 0 3.5rem 0' }}>
        <button
          onClick={handleLogout}
          style={{
            background: 'linear-gradient(90deg, #ec6090 0%, #d44d7a 100%)',
            color: 'white',
            fontSize: '1.3rem',
            fontWeight: 700,
            border: 'none',
            borderRadius: '30px',
            padding: '1.1rem 3.5rem',
            cursor: 'pointer',
            boxShadow: '0 4px 24px 0 rgba(236, 96, 144, 0.12)',
            letterSpacing: '1px',
            transition: 'background 0.2s',
          }}
        >
          Logout
        </button>
      </div>
    </main>
  );
};

export default Profile; 