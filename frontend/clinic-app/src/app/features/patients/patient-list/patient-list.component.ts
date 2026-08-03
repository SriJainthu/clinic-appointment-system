import { Component, OnInit, inject,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

import { PatientService } from '../../../core/services/patient.service';
import { ToastService } from '../../../core/services/toast.service';
import { Patient } from '../../../core/models/patient.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ConfirmDialogComponent
  ],
  templateUrl: './patient-list.component.html',
  styleUrl: './patient-list.component.css'
})
export class PatientListComponent implements OnInit {

  private patientService = inject(PatientService);
  private toast = inject(ToastService);
  private router = inject(Router);
 private cdr = inject(ChangeDetectorRef);
  patients: Patient[] = [];

  searchTerm = '';

  currentPage = 0;
  pageSize = 8;
  totalPages = 0;
  totalElements = 0;

  loading = false;

  deleteDialogOpen = false;
  patientToDelete: Patient | null = null;

  private searchSubject = new Subject<string>();

  constructor() {
    this.searchSubject
      .pipe(
        debounceTime(400),
        distinctUntilChanged()
      )
      .subscribe(() => {
        this.currentPage = 0;
        this.fetchPatients();
      });
  }

  ngOnInit(): void {
    this.fetchPatients();
  }

  fetchPatients(): void {

    this.loading = true;
 this.cdr.detectChanges();
    const request$ = this.searchTerm.trim()
      ? this.patientService.search(
          this.searchTerm.trim(),
          this.currentPage,
          this.pageSize
        )
      : this.patientService.getAll(
          this.currentPage,
          this.pageSize
        );

    request$.subscribe({

      next: (res) => {

        this.patients = res.content;
        this.totalPages = res.totalPages;
        this.totalElements = res.totalElements;

        this.loading = false;
         this.cdr.detectChanges();
      },

      error: () => {

        this.loading = false;
        this.toast.error('Failed to load patients');
      }

    });

  }

  onSearchChange(): void {
    this.searchSubject.next(this.searchTerm);
  }

  goToPage(page: number): void {

    if (page < 0 || page >= this.totalPages) {
      return;
    }

    this.currentPage = page;
    this.fetchPatients();

  }

  addPatient(): void {
    this.router.navigate(['/patients/new']);
  }

  editPatient(patient: Patient): void {
    this.router.navigate(['/patients/edit', patient.patientId]);
  }

  confirmDelete(patient: Patient): void {
    this.patientToDelete = patient;
    this.deleteDialogOpen = true;
  }

  onDeleteConfirmed(): void {

    if (!this.patientToDelete?.patientId) {
      return;
    }

    this.patientService.delete(this.patientToDelete.patientId).subscribe({

      next: () => {

        this.toast.success('Patient deleted successfully');

        this.deleteDialogOpen = false;
        this.patientToDelete = null;

        // If last item of last page deleted, move back one page
        if (this.patients.length === 1 && this.currentPage > 0) {
          this.currentPage--;
        }

        this.fetchPatients();

      },

      error: () => {

        this.toast.error('Failed to delete patient');

        this.deleteDialogOpen = false;
        this.patientToDelete = null;

      }

    });

  }

  onDeleteCancelled(): void {
    this.deleteDialogOpen = false;
    this.patientToDelete = null;
  }

  get pageNumbers(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, i) => i
    );
  }

  trackByPatient(index: number, patient: Patient): number {
    return patient.patientId!;
  }

}