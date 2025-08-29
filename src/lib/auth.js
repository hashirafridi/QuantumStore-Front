import { API_URL_USERS } from './config';
import { post } from './api';

const TOKEN_KEY = 'auth_token';
const USER_ID_KEY = 'user_id';

export async function loginUser({ email, password }) {
  const data = await post(`${API_URL_USERS}/login`, { email, password });
  if (data.token) {
    localStorage.setItem(TOKEN_KEY, data.token);
  }
  if (data.data && data.data.theUser && data.data.theUser._id) {
    localStorage.setItem(USER_ID_KEY, data.data.theUser._id);
    // Save the full user object (including role)
    localStorage.setItem('user_data', JSON.stringify(data.data.theUser));
  }
  return data;
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUserId() {
  return localStorage.getItem(USER_ID_KEY);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function removeUserId() {
  localStorage.removeItem(USER_ID_KEY);
}

export function isAuthenticated() {
  return !!getToken();
}

export function getUserRole() {
  try {
    const userData = JSON.parse(localStorage.getItem('user_data'));
    return userData && userData.role ? userData.role : null;
  } catch {
    return null;
  }
}

export function removeUserData() {
  localStorage.removeItem('user_data');
}






///// for noww ././.././//././././././././.././././/./..//.
// import { API_URL_USERS } from './config';
// import { post } from './api';

// const TOKEN_KEY = 'auth_token';
// const USER_ID_KEY = 'user_id';

// // Mock login function for development (direct login without API call)
// export async function loginUser({ email, password }) {
//   // For now, we'll directly mock the login process by setting a token and user ID in localStorage
//   // Remove this later when implementing real authentication

//   // Mocking a token and user ID (replace these with real values once implementing actual login)
//   const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4NWFmMzBlY2M2OWI2NTRhNjJiNDczMSIsImlhdCI6MTc1MTYyNTUwOSwiZXhwIjoxNzU5NDAxNTA5fQ.rNC7EQbDxg8OlCen0g1JpE2RJBNem2DXmmzxoxyPGdE';  // Example token
//   const mockUserId = '685af30ecc69b654a62b4731';   // Example user ID

//   // Save to localStorage
//   localStorage.setItem(TOKEN_KEY, mockToken);
//   localStorage.setItem(USER_ID_KEY, mockUserId);

//   // Return mocked data (similar structure to what real API might return)
//   return {
//     token: mockToken,
//     data: {
//       theUser: {
//         _id: mockUserId
//       }
//     }
//   };
// }

// export function getToken() {
//   return localStorage.getItem(TOKEN_KEY);
// }

// export function getUserId() {
//   return localStorage.getItem(USER_ID_KEY);
// }

// export function removeToken() {
//   localStorage.removeItem(TOKEN_KEY);
// }

// export function removeUserId() {
//   localStorage.removeItem(USER_ID_KEY);
// }

// export function isAuthenticated() {
//   // return !!getToken();
//   return true;
// }
