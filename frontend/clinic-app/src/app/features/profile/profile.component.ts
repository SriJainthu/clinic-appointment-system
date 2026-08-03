import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private profileService = inject(ProfileService);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  role: string | null = null;
  userId: number | null = null;

  loading = true;
  isSavingProfile = false;
  isChangingPassword = false;

  doctorForm = this.fb.group({
    doctorName: ['', Validators.required],
    specialization: [''],
    experience: [0],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    email: ['', [Validators.required, Validators.email]],
    gender: [''],
    availability: [''],
    consultationFee: [0]
  });

  patientForm = this.fb.group({
    patientName: ['', Validators.required],
    age: [0],
    gender: [''],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    email: ['', [Validators.required, Validators.email]],
    address: ['']
  });

  passwordForm = this.fb.group({
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required]
  });

  ngOnInit(): void {

    this.role = this.authService.getRole();

    const user = this.authService.getCurrentUser();
    this.userId = user?.userId ?? null;

    if (this.role === 'DOCTOR' && this.userId) {
      this.loadDoctorProfile();
    }
    else if (this.role === 'PATIENT' && this.userId) {
      this.loadPatientProfile();
    }
    else {
      this.loading = false;
    }

  }

  private loadDoctorProfile(): void {

    this.profileService.getDoctorProfile(this.userId!).subscribe({

      next: (doctor) => {

        this.doctorForm.patchValue(doctor);
        this.loading = false;
        this.cdr.detectChanges();

      },

      error: () => {

        this.loading = false;
        this.toast.error('Failed to load profile.');

      }

    });

  }

  private loadPatientProfile(): void {

    this.profileService.getPatientProfile(this.userId!).subscribe({

      next: (patient) => {

        this.patientForm.patchValue(patient);
        this.loading = false;
        this.cdr.detectChanges();

      },

      error: () => {

        this.loading = false;
        this.toast.error('Failed to load profile.');

      }

    });

  }

  saveDoctorProfile(): void {

    if (this.doctorForm.invalid || !this.userId) {

      this.doctorForm.markAllAsTouched();
      return;

    }

    this.isSavingProfile = true;

    this.profileService
      .updateDoctorProfile(this.userId, this.doctorForm.getRawValue() as any)
      .subscribe({

        next: () => {

          this.isSavingProfile = false;
          this.doctorForm.markAsPristine();
          this.toast.success('Profile updated successfully.');

        },

        error: (err: any) => {

          this.isSavingProfile = false;

          this.toast.error(
            err?.error?.message || 'Failed to update profile.'
          );

        }

      });

  }

  savePatientProfile(): void {

    if (this.patientForm.invalid || !this.userId) {

      this.patientForm.markAllAsTouched();
      return;

    }

    this.isSavingProfile = true;

    this.profileService
      .updatePatientProfile(this.userId, this.patientForm.getRawValue() as any)
      .subscribe({

        next: () => {

          this.isSavingProfile = false;
          this.patientForm.markAsPristine();
          this.toast.success('Profile updated successfully.');

        },

        error: (err: any) => {

          this.isSavingProfile = false;

          this.toast.error(
            err?.error?.message || 'Failed to update profile.'
          );

        }

      });

  }

  changePassword(): void {

    if (this.passwordForm.invalid) {

      this.passwordForm.markAllAsTouched();
      return;

    }

    const { newPassword, confirmPassword } =
      this.passwordForm.getRawValue();

    if (newPassword !== confirmPassword) {

      this.toast.error('Passwords do not match.');
      return;

    }

    if (!this.userId) return;

    this.isChangingPassword = true;

    const payload =
      this.role === 'DOCTOR'
        ? { ...this.doctorForm.getRawValue(), password: newPassword }
        : { ...this.patientForm.getRawValue(), password: newPassword };

    if (this.role === 'DOCTOR') {

      this.profileService
        .updateDoctorProfile(this.userId, payload as any)
        .subscribe({

          next: () => {

            this.isChangingPassword = false;
            this.passwordForm.reset();
            this.toast.success('Password changed successfully.');

          },

          error: (err: any) => {

            this.isChangingPassword = false;

            this.toast.error(
              err?.error?.message || 'Failed to change password.'
            );

          }

        });

    } else {

      this.profileService
        .updatePatientProfile(this.userId, payload as any)
        .subscribe({

          next: () => {

            this.isChangingPassword = false;
            this.passwordForm.reset();
            this.toast.success('Password changed successfully.');

          },

          error: (err: any) => {

            this.isChangingPassword = false;

            this.toast.error(
              err?.error?.message || 'Failed to change password.'
            );

          }

        });

    }

  }

  get df() {
    return this.doctorForm.controls;
  }

  get ptf() {
    return this.patientForm.controls;
  }

  get pf() {
    return this.passwordForm.controls;
  }

}