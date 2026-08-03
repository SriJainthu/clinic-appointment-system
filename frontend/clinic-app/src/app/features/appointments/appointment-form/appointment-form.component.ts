import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { AppointmentService } from '../../../core/services/appointment.service';
import { DoctorService } from '../../../core/services/doctor.service';
import { PatientService } from '../../../core/services/patient.service';
import { ToastService } from '../../../core/services/toast.service';

import { Doctor } from '../../../core/models/doctor.model';
import { Patient } from '../../../core/models/patient.model';

@Component({
  selector: 'app-appointment-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './appointment-form.component.html',
  styleUrl: './appointment-form.component.css'
})
export class AppointmentFormComponent implements OnInit {

  private fb = inject(FormBuilder);
  private appointmentService = inject(AppointmentService);
  private doctorService = inject(DoctorService);
  private patientService = inject(PatientService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEditMode = false;
  isSaving = false;

  appointmentId: number | null = null;

  doctors: Doctor[] = [];
  patients: Patient[] = [];

  readonly minDate = new Date().toISOString().split('T')[0];

  appointmentForm = this.fb.group({

    doctorId: [
      null as number | null,
      Validators.required
    ],

    patientId: [
      null as number | null,
      Validators.required
    ],

    appointmentDate: [
      '',
      Validators.required
    ],

    appointmentTime: [
      '',
      Validators.required
    ]

  });

  get f() {
    return this.appointmentForm.controls;
  }

  ngOnInit(): void {

    this.loadDoctors();
    this.loadPatients();

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.isEditMode = true;
      this.appointmentId = +id;
      this.loadAppointment(this.appointmentId);
    }

  }

  loadDoctors(): void {

    this.doctorService.getAll(0, 100).subscribe({

      next: (response) => {
        this.doctors = response.content;
      },

      error: () => {
        this.toast.error('Unable to load doctors');
      }

    });

  }

  loadPatients(): void {

    this.patientService.getAll(0, 100).subscribe({

      next: (response) => {
        this.patients = response.content;
      },

      error: () => {
        this.toast.error('Unable to load patients');
      }

    });

  }

  loadAppointment(id: number): void {

    this.appointmentService.getById(id).subscribe({

      next: (appointment) => {

        this.appointmentForm.patchValue({

          doctorId: appointment.doctorId,

          patientId: appointment.patientId,

          appointmentDate: appointment.appointmentDate,

          appointmentTime: appointment.appointmentTime

        });

      },

      error: () => {
        this.toast.error('Failed to load appointment details');
      }

    });

  }

  onSubmit(): void {

    if (this.appointmentForm.invalid) {

      this.appointmentForm.markAllAsTouched();
      return;

    }

    this.isSaving = true;

    const formValue = {
      ...this.appointmentForm.value
    } as any;

    if (
      formValue.appointmentTime &&
      formValue.appointmentTime.length === 5
    ) {
      formValue.appointmentTime += ':00';
    }

    if (this.isEditMode && this.appointmentId) {

      this.appointmentService.update(this.appointmentId, formValue)
        .subscribe({

          next: () => {

            this.toast.success('Appointment updated successfully');
            this.router.navigate(['/appointments']);

          },

          error: (err) => {

            this.isSaving = false;

            this.toast.error(
              err?.error?.message ||
              'Failed to update appointment'
            );

          }

        });

    } else {

      this.appointmentService.book(formValue)
        .subscribe({

          next: () => {

            this.toast.success('Appointment booked successfully');
            this.router.navigate(['/appointments']);

          },

          error: (err) => {

            this.isSaving = false;

            this.toast.error(
              err?.error?.message ||
              'Failed to book appointment'
            );

          }

        });

    }

  }

  onCancel(): void {

    this.router.navigate(['/appointments']);

  }

}