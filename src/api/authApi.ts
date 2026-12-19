export interface LoginRequest {
  employeeCode: string;
  password: string;
}

export interface BackendUser {
  id: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  status: string;
  role: {
    id: number;
    name: string;
  };
}

export interface LoginResponse {
  message: string;
  accessToken: string;
  user: BackendUser;
}

const API_BASE_URL = 'http://127.0.0.1:3000';

export async function loginUser(
  employeeCode: string,
  password: string,
): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      employeeCode,
      password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Login failed');
  }

  return data;
}