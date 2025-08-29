// AI Game Compatibility API
import { API_URL_GAMES } from './config';

/**
 * Checks game compatibility with given hardware specs.
 * @param {string} gameId - The ID of the game to check compatibility for.
 * @param {Object} specs - The hardware specs to check against.
 * @param {string} specs.cpu - CPU model.
 * @param {string} specs.gpu - GPU model.
 * @param {string|number} specs.ram - RAM amount.
 * @param {string|number} specs.storage - Storage amount.
 * @returns {Promise<Object>} - The API response.
 */
export async function checkGameCompatibility(gameId, { cpu, gpu, ram, storage }) { 
  const url = `${API_URL_GAMES}/checkGameCompatibility/${gameId}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ cpu, gpu, ram, storage }),
  });
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return response.json();
} 

/**
 * Gets game recommendations based on hardware specs.
 * @param {Object} specs - The hardware specs to check against.
 * @param {string} specs.cpu - CPU model.
 * @param {string} specs.gpu - GPU model.
 * @param {string|number} specs.ram - RAM amount.
 * @param {string|number} specs.storage - Storage amount.
 * @returns {Promise<Object>} - The API response.
 */
export async function recommendGames({ cpu, gpu, ram, storage }) {
  const url = `${API_URL_GAMES}/recommendGames`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ cpu, gpu, ram, storage }),
  });
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return response.json();
} 