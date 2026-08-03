export interface Patient {
  patientId?: number;
  patientName: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  password?: string;
  address: string;
}