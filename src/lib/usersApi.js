import { API_URL_USERS } from './config';
import { useQuery } from '@tanstack/react-query';

export async function signupUser({ name, email, password, confirmPassword }) {
  const response = await fetch(`${API_URL_USERS}/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      email,
      password,
      confirmPassword,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to sign up');
  }

  return response.json();
}

export async function assignRole({ id, role }) {
  const response = await fetch(`${API_URL_USERS}/role/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ role }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to assign role');
  }

  return response.json();
}

export function useGetAllUsers() {
  return useQuery({
    queryKey: ['getAllUsers'],
    queryFn: async () => {
      const response = await fetch(`${API_URL_USERS}/getAllUsers`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch users');
      }
      return response.json();
    }
  });
}

export async function deleteUser(id) {
  const response = await fetch(`${API_URL_USERS}/deleteUser/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to delete user');
  }
  return response.json();
}

export async function logoutUser() {
  const response = await fetch(`${API_URL_USERS}/logout`, {
    method: 'POST',
    credentials: 'include', // in case cookies/session are used
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to log out');
  }
  return response.json();
}

export async function forgotPassword({email}) {
  const response = await fetch(`${API_URL_USERS}/forgotPassword`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to send forgot password email');
  }
  return response.json();
}

export async function verifyOtp({ email, otp }) {
  const response = await fetch(`${API_URL_USERS}/verifyOtp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, otp }),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to verify OTP');
  }
  return response.json();
}

export async function resetPassword({ email, otp, password, confirmPassword }) {
  const response = await fetch(`${API_URL_USERS}/resetPassword`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, otp, password, confirmPassword }),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to reset password');
  }
  return response.json();
} 