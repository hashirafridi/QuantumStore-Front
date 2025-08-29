import { useQuery } from '@tanstack/react-query';
import { API_URL_GAMES } from './config';
import { getUserId, getToken } from './auth';

async function fetchLibraryGames() {
  const userId = getUserId();
  const token = getToken();
  if (!userId) throw new Error('User not logged in');
  if (!token) throw new Error('No auth token found');
  const response = await fetch(`${API_URL_GAMES}/getLibraryGames/${userId}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}

export async function fetchUserDetails() {
  const token = getToken();
  if (!token) throw new Error('No auth token found');
  const response = await fetch(`${API_URL_GAMES.replace('/games', '/users')}/getMe`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}

export function useLibraryGames() {
  return useQuery({
    queryKey: ['libraryGames'],
    queryFn: fetchLibraryGames,
  });
}

export function useUserDetails() {
  return useQuery({
    queryKey: ['userDetails'],
    queryFn: fetchUserDetails,
  });
}

export async function updateUserDetails(updateData) {
  const token = getToken();
  if (!token) throw new Error('No auth token found');
  const response = await fetch(`${API_URL_GAMES.replace('/games', '/users')}/updateMe`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updateData),
  });
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}

export async function addGameToLibrary({gameId}) {
  const token = getToken();
  if (!token) throw new Error('No auth token found');
  const response = await fetch(`${API_URL_GAMES}/addToLibrary/${gameId}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}

export async function removeGameFromLibrary({ gameId }) {
  const token = getToken();
  if (!token) throw new Error('No auth token found');
  const response = await fetch(`${API_URL_GAMES}/removeLibraryGame/${gameId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}

export async function markGameAsDownloaded({ gameId }) {
  const token = getToken();
  if (!token) throw new Error('No auth token found');
  const response = await fetch(`${API_URL_GAMES}/markDownloaded/${gameId}`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
} 