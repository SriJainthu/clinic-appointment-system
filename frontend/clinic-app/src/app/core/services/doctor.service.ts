import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Doctor } from '../models/doctor.model';
import { PageResponse } from '../models/page.model';

@Injectable({ providedIn: 'root' })
export class DoctorService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/doctors`;

  getAll(page: number, size: number): Observable<PageResponse<Doctor>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<Doctor>>(this.baseUrl, { params });
  }

  search(name: string, page: number, size: number): Observable<PageResponse<Doctor>> {
    const params = new HttpParams().set('name', name).set('page', page).set('size', size);
    return this.http.get<PageResponse<Doctor>>(`${this.baseUrl}/search`, { params });
  }

  filterBySpecialization(specialization: string, page: number, size: number): Observable<PageResponse<Doctor>> {
    const params = new HttpParams().set('specialization', specialization).set('page', page).set('size', size);
    return this.http.get<PageResponse<Doctor>>(`${this.baseUrl}/filter`, { params });
  }

  getById(id: number): Observable<Doctor> {
    return this.http.get<Doctor>(`${this.baseUrl}/${id}`);
  }

  create(doctor: Doctor): Observable<Doctor> {
    return this.http.post<Doctor>(this.baseUrl, doctor);
  }

  update(id: number, doctor: Doctor): Observable<Doctor> {
    return this.http.put<Doctor>(`${this.baseUrl}/${id}`, doctor);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}