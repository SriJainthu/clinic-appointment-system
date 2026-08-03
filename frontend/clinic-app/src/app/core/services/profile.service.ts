import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Doctor } from '../models/doctor.model';
import { Patient } from '../models/patient.model';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private http = inject(HttpClient);

  getDoctorProfile(id: number): Observable<Doctor> {
    return this.http.get<Doctor>(`${environment.apiUrl}/doctors/${id}`);
  }

  updateDoctorProfile(id: number, data: Doctor): Observable<Doctor> {
    return this.http.put<Doctor>(`${environment.apiUrl}/doctors/${id}`, data);
  }

  getPatientProfile(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${environment.apiUrl}/patients/${id}`);
  }

  updatePatientProfile(id: number, data: Patient): Observable<Patient> {
    return this.http.put<Patient>(`${environment.apiUrl}/patients/${id}`, data);
  }
}