import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

import { DoctorService } from '../../../core/services/doctor.service';
import { ToastService } from '../../../core/services/toast.service';
import { Doctor } from '../../../core/models/doctor.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-doctor-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ConfirmDialogComponent
  ],
  templateUrl: './doctor-list.component.html',
  styleUrl: './doctor-list.component.css'
})
export class DoctorListComponent implements OnInit {

  private doctorService = inject(DoctorService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  doctors: Doctor[] = [];

  searchTerm = '';

  currentPage = 0;
  pageSize = 8;

  totalPages = 0;
  totalElements = 0;

  loading = false;

  deleteDialogOpen = false;
  doctorToDelete: Doctor | null = null;

  private searchSubject = new Subject<string>();

  constructor() {

    this.searchSubject
      .pipe(
        debounceTime(400),
        distinctUntilChanged()
      )
      .subscribe(() => {
        this.currentPage = 0;
        this.fetchDoctors();
      });

  }

  ngOnInit(): void {
    this.fetchDoctors();
  }

  fetchDoctors(): void {

    this.loading = true;

    const request$ = this.searchTerm.trim()
      ? this.doctorService.search(
          this.searchTerm.trim(),
          this.currentPage,
          this.pageSize
        )
      : this.doctorService.getAll(
          this.currentPage,
          this.pageSize
        );

    request$.subscribe({

      next: (response) => {

        this.doctors = response.content;
        this.totalPages = response.totalPages;
        this.totalElements = response.totalElements;

        this.loading = false;

        this.cdr.detectChanges();

      },

      error: (err) => {

        console.error(err);

        this.loading = false;

        this.toast.error('Failed to load doctors');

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

    this.fetchDoctors();

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }

  addDoctor(): void {

    this.router.navigate(['/doctors/new']);

  }

  editDoctor(doctor: Doctor): void {

    this.router.navigate([
      '/doctors/edit',
      doctor.doctorId
    ]);

  }

  confirmDelete(doctor: Doctor): void {

    this.doctorToDelete = doctor;

    this.deleteDialogOpen = true;

  }

  onDeleteConfirmed(): void {

    if (!this.doctorToDelete?.doctorId) return;

    this.doctorService.delete(this.doctorToDelete.doctorId).subscribe({

      next: () => {

        this.toast.success('Doctor deleted successfully');

        this.deleteDialogOpen = false;

        this.doctorToDelete = null;

        // If last item of current page removed
        if (
          this.doctors.length === 1 &&
          this.currentPage > 0
        ) {
          this.currentPage--;
        }

        this.fetchDoctors();

      },

      error: (err) => {

        console.error(err);

        this.toast.error(
          err?.error?.message ||
          'Failed to delete doctor'
        );

        this.deleteDialogOpen = false;

        this.doctorToDelete = null;

      }

    });

  }

  onDeleteCancelled(): void {

    this.deleteDialogOpen = false;

    this.doctorToDelete = null;

  }

  get pageNumbers(): number[] {

    return Array.from(
      { length: this.totalPages },
      (_, index) => index
    );

  }

}