export interface Appointment {
  appointmentId?: number;
  doctorId: number;
  doctorName?: string;
  specialization?: string;
  patientId: number;
  patientName?: string;
  appointmentDate: string; // ISO format yyyy-MM-dd
  appointmentTime: string; // HH:mm:ss
  status?: 'Scheduled' | 'Completed' | 'Cancelled';
}