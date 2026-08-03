export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  role: 'ADMIN' | 'DOCTOR' | 'PATIENT';
  userId: number;
  name: string;
}