import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Appointment } from '../models/appointment.model';
import { PageResponse } from '../models/page.model';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/appointments`;

  getAll(page: number, size: number): Observable<PageResponse<Appointment>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<Appointment>>(this.baseUrl, { params });
  }

  filterByDate(date: string, page: number, size: number): Observable<PageResponse<Appointment>> {
    const params = new HttpParams().set('date', date).set('page', page).set('size', size);
    return this.http.get<PageResponse<Appointment>>(`${this.baseUrl}/filter/date`, { params });
  }

  filterByDoctor(doctorId: number, page: number, size: number): Observable<PageResponse<Appointment>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<Appointment>>(`${this.baseUrl}/filter/doctor/${doctorId}`, { params });
  }

  filterByStatus(status: string, page: number, size: number): Observable<PageResponse<Appointment>> {
    const params = new HttpParams().set('status', status).set('page', page).set('size', size);
    return this.http.get<PageResponse<Appointment>>(`${this.baseUrl}/filter/status`, { params });
  }

  getById(id: number): Observable<Appointment> {
    return this.http.get<Appointment>(`${this.baseUrl}/${id}`);
  }

  book(appointment: Appointment): Observable<Appointment> {
    return this.http.post<Appointment>(this.baseUrl, appointment);
  }

  update(id: number, appointment: Appointment): Observable<Appointment> {
    return this.http.put<Appointment>(`${this.baseUrl}/${id}`, appointment);
  }

  updateStatus(id: number, status: string): Observable<Appointment> {
    return this.http.patch<Appointment>(`${this.baseUrl}/${id}/status`, { status });
  }

  cancel(id: number): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/${id}/cancel`, {});
  }
}