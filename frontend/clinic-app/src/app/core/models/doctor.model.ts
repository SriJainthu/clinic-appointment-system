export interface Doctor {
  doctorId?: number;
  doctorName: string;
  specialization: string;
  experience: number;
  phone: string;
  email: string;
  password?: string;
  gender: string;
  availability: string;
  consultationFee: number;
}