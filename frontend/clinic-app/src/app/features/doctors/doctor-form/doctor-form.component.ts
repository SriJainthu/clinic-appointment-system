import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { DoctorService } from '../../../core/services/doctor.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-doctor-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule
  ],
  templateUrl: './doctor-form.component.html',
  styleUrl: './doctor-form.component.css'
})
export class DoctorFormComponent implements OnInit {

  private fb = inject(FormBuilder);
  private doctorService = inject(DoctorService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  isEditMode = false;
  doctorId: number | null = null;

  loading = false;
  saving = false;

  showPassword = false;

  specializations = [
    'Cardiology',
    'Dermatology',
    'Neurology',
    'Orthopedics',
    'Pediatrics',
    'Psychiatry',
    'General Medicine',
    'ENT',
    'Gynecology'
  ];

  doctorForm = this.fb.group({
    doctorName: ['', [Validators.required, Validators.maxLength(100)]],
    specialization: ['', Validators.required],
    experience: [0, [Validators.required, Validators.min(0)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.minLength(6)]],
    gender: ['Male', Validators.required],
    availability: ['AVAILABLE', Validators.required],
    consultationFee: [0, [Validators.required, Validators.min(0)]],
  });

  get f() {
    return this.doctorForm.controls;
  }

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {

      this.isEditMode = true;
      this.doctorId = Number(id);

      this.f.password.clearValidators();
      this.f.password.updateValueAndValidity();

      this.loadDoctor(this.doctorId);

    } else {

      this.f.password.setValidators([
        Validators.required,
        Validators.minLength(6)
      ]);

      this.f.password.updateValueAndValidity();
    }
  }

  loadDoctor(id: number): void {

    this.loading = true;

    this.doctorService.getById(id).subscribe({

      next: doctor => {

        this.doctorForm.patchValue({

          doctorName: doctor.doctorName,
          specialization: doctor.specialization,
          experience: doctor.experience,
          phone: doctor.phone,
          email: doctor.email,
          gender: doctor.gender,
          availability: doctor.availability,
          consultationFee: doctor.consultationFee

        });

        this.loading = false;
        this.cdr.detectChanges();

      },

      error: () => {

        this.loading = false;

        this.toast.error('Unable to load doctor details.');

      }

    });

  }

  onSubmit(): void {

    if (this.doctorForm.invalid) {

      this.doctorForm.markAllAsTouched();

      this.toast.warning('Please complete all required fields.');

      return;

    }

    if (this.saving) {
      return;
    }

    this.saving = true;

    const doctor = { ...this.doctorForm.value } as any;

    if (this.isEditMode && !doctor.password) {
      delete doctor.password;
    }

    if (this.isEditMode) {

      this.updateDoctor(doctor);

    } else {

      this.createDoctor(doctor);

    }

  }

  private createDoctor(doctor: any): void {

    this.doctorService.create(doctor).subscribe({

      next: () => {

        this.saving = false;

        this.toast.success('Doctor added successfully.');

        this.router.navigate(['/doctors']);

      },

      error: err => {

        this.saving = false;

        this.toast.error(
          err?.error?.message ??
          'Unable to add doctor.'
        );

      }

    });

  }

  private updateDoctor(doctor: any): void {

    if (!this.doctorId) return;

    this.doctorService.update(this.doctorId, doctor).subscribe({

      next: () => {

        this.saving = false;

        this.toast.success('Doctor updated successfully.');

        this.router.navigate(['/doctors']);

      },

      error: err => {

        this.saving = false;

        this.toast.error(
          err?.error?.message ??
          'Unable to update doctor.'
        );

      }

    });

  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onCancel(): void {
    this.router.navigate(['/doctors']);
  }

}