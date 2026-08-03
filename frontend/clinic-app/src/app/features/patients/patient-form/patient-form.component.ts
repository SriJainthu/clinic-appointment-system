import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { PatientService } from '../../../core/services/patient.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './patient-form.component.html',
  styleUrl: './patient-form.component.css'
})
export class PatientFormComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly patientService = inject(PatientService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  isEditMode = false;
  patientId: number | null = null;

  patientForm = this.fb.group({
    patientName: [
      '',
      [
        Validators.required,
        Validators.maxLength(100)
      ]
    ],

    age: [
      0,
      [
        Validators.required,
        Validators.min(0),
        Validators.max(120)
      ]
    ],

    gender: [
      'Male',
      Validators.required
    ],

    phone: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[0-9]{10}$/)
      ]
    ],

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    password: [
      '',
      [
        Validators.minLength(6)
      ]
    ],

    address: ['']
  });

  get f() {
    return this.patientForm.controls;
  }

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {

      this.isEditMode = true;
      this.patientId = +id;

      this.f.password.clearValidators();
      this.f.password.updateValueAndValidity();

      this.loadPatient(this.patientId);

    } else {

      this.f.password.setValidators([
        Validators.required,
        Validators.minLength(6)
      ]);

      this.f.password.updateValueAndValidity();
    }
  }

  private loadPatient(id: number): void {

    this.patientService.getById(id).subscribe({

      next: patient => {

        this.patientForm.patchValue({

          patientName: patient.patientName,
          age: patient.age,
          gender: patient.gender,
          phone: patient.phone,
          email: patient.email,
          address: patient.address

        });

      },

      error: () => {

        this.toast.error('Failed to load patient details.');

      }

    });

  }

  onSubmit(): void {

    if (this.patientForm.invalid) {

      this.patientForm.markAllAsTouched();
      return;

    }

    const payload = {
      ...this.patientForm.value
    } as any;

    if (this.isEditMode && !payload.password) {
      delete payload.password;
    }

    const request = this.isEditMode && this.patientId
      ? this.patientService.update(this.patientId, payload)
      : this.patientService.create(payload);

    request.subscribe({

      next: () => {

        this.toast.success(
          this.isEditMode
            ? 'Patient updated successfully.'
            : 'Patient registered successfully.'
        );

        this.router.navigate(['/patients']);

      },

      error: (err) => {

        this.toast.error(
          err?.error?.message ??
          (
            this.isEditMode
              ? 'Failed to update patient.'
              : 'Failed to register patient.'
          )
        );

      }

    });

  }

  onCancel(): void {

    this.router.navigate(['/patients']);

  }

}