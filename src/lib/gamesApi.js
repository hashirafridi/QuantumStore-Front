import { useQuery, useMutation } from '@tanstack/react-query';
import { API_URL_GAMES } from './config';
import { toast } from 'react-toastify';
import { getToken } from './auth';

async function fetchMostPopularGames() {
  const response = await fetch(`${API_URL_GAMES}/mostPopularGames`);
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}

async function fetchSystemDetails() {
  const response = await fetch(`${API_URL_GAMES}/getSystemDetails`);
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}

async function fetchFeaturedGames() {
  const response = await fetch(`${API_URL_GAMES}/featuredGames`);
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}

async function fetchTopDownloads() {
  const response = await fetch(`${API_URL_GAMES}/topDownloads`);
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}

async function fetchGamesByPlatform(platform) {
  const response = await fetch(`${API_URL_GAMES}/platform/${platform}`);
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}

async function createGame(gameData) {
  const formData = new FormData();
  
  // Add basic game data
  formData.append('name', gameData.name);
  formData.append('description', gameData.description);
  formData.append('developers', gameData.developers);
  formData.append('video', gameData.trailer);
  formData.append('genre', JSON.stringify(gameData.genres));
  formData.append('platform', 'pc');
  
  // Add requirement references if provided
  if (gameData.minimumReq) {
    formData.append('minimumReq', gameData.minimumReq);
  }
  if (gameData.recommendedReq) {
    formData.append('recommendedReq', gameData.recommendedReq);
  }
  
  // Add files - match multer field names exactly
  if (gameData.pfp) {
    formData.append('profilePicture', gameData.pfp);
  }
  if (gameData.gameFile) {
    formData.append('gameFile', gameData.gameFile);
  }
  if (gameData.pictures && gameData.pictures.length > 0) {
    gameData.pictures.forEach((picture, index) => {
      formData.append('pictures', picture);
    });
  }

  const response = await fetch(`${API_URL_GAMES}/createGame`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to create game: ${response.status} - ${errorText}`);
  }
  
  return response.json();
}

async function createRequirement(requirementData) {
  // Validate required fields according to schema
  const requiredFields = ['cpu', 'gpu', 'ram', 'storage'];
  const missingFields = requiredFields.filter(field => !requirementData[field] || requirementData[field].toString().trim() === '');
  
  if (missingFields.length > 0) {
    throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
  }

  // Convert ram and storage to numbers and validate
  const ram = parseInt(requirementData.ram);
  const storage = parseInt(requirementData.storage);
  
  if (isNaN(ram) || ram <= 0) {
    throw new Error('RAM must be a valid positive number');
  }
  
  if (isNaN(storage) || storage <= 0) {
    throw new Error('Storage must be a valid positive number');
  }

  // Structure the requirement data according to the schema
  const requirementPayload = {
    cpu: requirementData.cpu.trim(),
    gpu: requirementData.gpu.trim(),
    ram: ram,
    storage: storage,
    os: requirementData.os ? requirementData.os.trim() : undefined
  };

  const response = await fetch(`${API_URL_GAMES}/createRequirement`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requirementPayload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to create requirement: ${response.status} - ${errorText}`);
  }
  
  return response.json();
}

async function fetchGameDetails(gameId = '6867c402fac54d76e7095db5') {
  const response = await fetch(`${API_URL_GAMES}/getGame/${gameId}`);
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}

async function fetchAllGames() {
  const response = await fetch(`${API_URL_GAMES}/getAllGames`);
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}

async function fetchFilteredGames(searchParams) {
  // Build query string from search parameters
  const queryString = new URLSearchParams(searchParams).toString();
  const url = queryString ? `${API_URL_GAMES}/search?${queryString}` : `${API_URL_GAMES}/search`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}

export function useMostPopularGames() {
  return useQuery({
    queryKey: ['mostPopularGames'],
    queryFn: fetchMostPopularGames,
  });
}

export function useSystemDetails() {
  return useQuery({
    queryKey: ['systemDetails'],
    queryFn: fetchSystemDetails,
  });
}

export function useFeaturedGames() {
  return useQuery({
    queryKey: ['featuredGames'],
    queryFn: fetchFeaturedGames,
  });
}

export function useTopDownloads() {
  return useQuery({
    queryKey: ['topDownloads'],
    queryFn: fetchTopDownloads,
  });
}

export function useCreateGame() {
  return useMutation({
    mutationFn: createGame,
    onSuccess: (data) => {
      console.log('Game created successfully:', data);
      // You can add success notifications or redirect logic here
    },
    onError: (error) => {
      console.error('Error creating game:', error);
      // You can add error notifications here
    },
  });
}

export function useCreateRequirement() {
  return useMutation({
    mutationFn: createRequirement,
    onSuccess: (data) => {
      console.log('Requirement created successfully:', data);
      // You can add success notifications or redirect logic here
    },
    onError: (error) => {
      console.error('Error creating requirement:', error);
      // You can add error notifications here
    },
  });
}

export function useGamesByPlatform(platform) {
  return useQuery({
    queryKey: ['gamesByPlatform', platform],
    queryFn: () => fetchGamesByPlatform(platform),
    enabled: !!platform,
  });
}

export function useGameDetails(gameId = '6867c402fac54d76e7095db5') {
  return useQuery({
    queryKey: ['gameDetails', gameId],
    queryFn: () => fetchGameDetails(gameId),
    enabled: !!gameId,
  });
}

export function useAllGames() {
  return useQuery({
    queryKey: ['allGames'],
    queryFn: fetchAllGames,
  });
}

export function useFilteredGames(searchParams) {
  return useQuery({
    queryKey: ['filteredGames', searchParams],
    queryFn: () => fetchFilteredGames(searchParams),
    enabled: !!searchParams && Object.keys(searchParams).length > 0,
  });
}
export async function deleteGame(gameId) {
  if (!gameId) throw new Error('No game ID provided');
  const response = await fetch(`${API_URL_GAMES}/deleteGame/${gameId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete game');
  }
  return response.json();
} 

async function updateGame({ gameId, formData }) {
  if (!gameId) throw new Error('No game ID provided');

  // // Log FormData contents
  // for (let pair of formData.entries()) {
  //   console.log(pair[0] + ':', pair[1]);
  // }

  const response = await fetch(`${API_URL_GAMES}/updateGame/${gameId}`, {
    method: 'PATCH',
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to update game: ${response.status} - ${errorText}`);
  }
  
  return response.json();
}

export function useUpdateGame() {
  return useMutation({
    mutationFn: updateGame,
    onSuccess: (data) => {
      console.log('Game updated successfully:', data);
    },
    onError: (error) => {
      console.error('Error updating game:', error);
    },
  });
} 

export function useDeleteGame() {
  return useMutation({
    mutationFn: deleteGame,
    onSuccess: () => {
      toast.success('Game deleted successfully!');
    },
    onError: () => {
      toast.error('Error deleting game.');
    },
  });
}

export async function downloadGame({id}) {
  const response = await fetch(`${API_URL_GAMES}/downloadGame/${id}`, {
    method: 'GET',
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to download game');
  }
  return response;
} 

export async function createReview({ gameId, review, rating }) {
  if (!gameId) throw new Error('No game ID provided');
  const token = getToken();
  if (!token) throw new Error('No auth token found');
  const response = await fetch(`${API_URL_GAMES.replace('/games', '/reviews')}/${gameId}/createReview`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ review, rating }),
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to create review: ${response.status} - ${errorText}`);
  }
  return response.json();
} 

export async function getAllReviews({ gameId }) {

  if (!gameId) throw new Error('No game ID provided');
  const token = getToken();
  if (!token) throw new Error('No auth token found');
  const response = await fetch(`${API_URL_GAMES.replace('/games', '/reviews')}/${gameId}/getAllReviews`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to fetch reviews: ${response.status} - ${errorText}`);
  }
  const data = await response.json();
  return data;
} 

