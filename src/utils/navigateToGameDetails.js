// Navigates to the details page for a given game ID
export function navigateToGameDetails(gameId) {
  if (!gameId) return;
  window.location.href = `/details/${gameId}`;
} 