import { Component, OnInit, inject,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AppointmentService } from '../../../core/services/appointment.service';
import { DoctorService } from '../../../core/services/doctor.service';
import { ToastService } from '../../../core/services/toast.service';
import { AuthService } from '../../../core/services/auth.service';

import { Appointment } from '../../../core/models/appointment.model';
import { Doctor } from '../../../core/models/doctor.model';

import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-appointment-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ConfirmDialogComponent
  ],
  templateUrl: './appointment-list.component.html',
  styleUrl: './appointment-list.component.css'
})
export class AppointmentListComponent implements OnInit {

  private appointmentService = inject(AppointmentService);
  private doctorService = inject(DoctorService);
  private toast = inject(ToastService);
  private router = inject(Router);
 private cdr = inject(ChangeDetectorRef);
  readonly authService = inject(AuthService);

  appointments: Appointment[] = [];
  doctors: Doctor[] = [];

  loading = false;

  currentPage = 0;
  pageSize = 8;
  totalPages = 0;
  totalElements = 0;

  filterDate = '';
  filterDoctorId: number | null = null;
  filterStatus = '';

  cancelDialogOpen = false;
  appointmentToCancel: Appointment | null = null;

  ngOnInit(): void {
    this.loadDoctors();
    this.fetchAppointments();
  }

  // ----------------------------------------------------
  // Load Doctors
  // ----------------------------------------------------

  loadDoctors(): void {
    this.doctorService.getAll(0, 100).subscribe({
      next: (res) => {
        this.doctors = res.content;
        this.cdr.detectChanges();
      }
    });
  }

  // ----------------------------------------------------
  // Fetch Appointments
  // ----------------------------------------------------

  fetchAppointments(): void {

    this.loading = true;
    this.cdr.detectChanges();

    let request$;

    if (this.filterDate) {
      request$ = this.appointmentService.filterByDate(
        this.filterDate,
        this.currentPage,
        this.pageSize
      );
    }
    else if (this.filterDoctorId) {
      request$ = this.appointmentService.filterByDoctor(
        this.filterDoctorId,
        this.currentPage,
        this.pageSize
      );
    }
    else if (this.filterStatus) {
      request$ = this.appointmentService.filterByStatus(
        this.filterStatus,
        this.currentPage,
        this.pageSize
      );
    }
    else {
      request$ = this.appointmentService.getAll(
        this.currentPage,
        this.pageSize
      );
    }

    request$.subscribe({
      next: (res) => {

        this.appointments = res.content;

        this.totalPages = res.totalPages;
        this.totalElements = res.totalElements;

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: () => {
        this.loading = false;
        this.toast.error('Failed to load appointments');
      }
    });

  }

  // ----------------------------------------------------
  // Filters
  // ----------------------------------------------------

  onFilterChange(): void {
    this.currentPage = 0;
    this.fetchAppointments();
  }

  clearFilters(): void {

    this.filterDate = '';
    this.filterDoctorId = null;
    this.filterStatus = '';

    this.currentPage = 0;

    this.fetchAppointments();
  }

  // ----------------------------------------------------
  // Pagination
  // ----------------------------------------------------

  goToPage(page: number): void {

    if (page < 0 || page >= this.totalPages) {
      return;
    }

    this.currentPage = page;
    this.fetchAppointments();
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }

  // ----------------------------------------------------
  // Navigation
  // ----------------------------------------------------

  bookAppointment(): void {
    this.router.navigate(['/appointments/new']);
  }

  editAppointment(appointment: Appointment): void {
    this.router.navigate([
      '/appointments/edit',
      appointment.appointmentId
    ]);
  }

  // ----------------------------------------------------
  // Complete Appointment
  // ----------------------------------------------------

  markCompleted(appointment: Appointment): void {

    if (!appointment.appointmentId) {
      return;
    }

    this.appointmentService
      .updateStatus(
        appointment.appointmentId,
        'Completed'
      )
      .subscribe({

        next: () => {
          this.toast.success(
            'Appointment marked as completed'
          );
          this.fetchAppointments();
        },

        error: () => {
          this.toast.error(
            'Failed to update appointment status'
          );
        }

      });

  }

  // ----------------------------------------------------
  // Cancel Appointment
  // ----------------------------------------------------

  confirmCancel(appointment: Appointment): void {
    this.appointmentToCancel = appointment;
    this.cancelDialogOpen = true;
  }

  onCancelConfirmed(): void {

    if (!this.appointmentToCancel?.appointmentId) {
      return;
    }

    this.appointmentService
      .cancel(this.appointmentToCancel.appointmentId)
      .subscribe({

        next: () => {

          this.toast.success(
            'Appointment cancelled successfully'
          );

          this.cancelDialogOpen = false;
          this.appointmentToCancel = null;

          this.fetchAppointments();

        },

        error: () => {

          this.toast.error(
            'Failed to cancel appointment'
          );

          this.cancelDialogOpen = false;
        }

      });

  }

  onCancelDismissed(): void {
    this.cancelDialogOpen = false;
    this.appointmentToCancel = null;
  }

  // ----------------------------------------------------
  // Helpers
  // ----------------------------------------------------

  get isAdmin(): boolean {
    return this.authService.getRole() === 'ADMIN';
  }

}