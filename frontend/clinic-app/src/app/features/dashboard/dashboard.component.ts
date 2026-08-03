import { Component, OnInit, inject,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';

import {
  trigger,
  transition,
  style,
  animate,
  query,
  stagger
} from '@angular/animations';

import { environment } from '../../../environments/environment';
import { DashboardStats } from '../../core/models/dashboard.model';
import { AppointmentService } from '../../core/services/appointment.service';
import { Appointment } from '../../core/models/appointment.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',

  animations: [
    trigger('pageAnimation', [
      transition(':enter', [
        query('.dashboard-hero', [
          style({ opacity: 0, transform: 'translateY(-25px)' }),
          animate('600ms ease', style({ opacity: 1, transform: 'translateY(0)' }))
        ]),

        query('.stat-card', [
          style({ opacity: 0, transform: 'translateY(40px)' }),
          stagger(120, [
            animate('500ms cubic-bezier(.22,1,.36,1)', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ]),

        query('.dashboard-panel', [
          style({ opacity: 0, transform: 'translateY(40px)' }),
          stagger(180, [
            animate('650ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ])
      ])
    ])
  ]
})
export class DashboardComponent implements OnInit {
  private http = inject(HttpClient);
  private appointmentService = inject(AppointmentService);
private cdr = inject(ChangeDetectorRef);
  stats: DashboardStats | null = null;
  recentAppointments: Appointment[] = [];
  loading = true; // NEW — controls when the animated content actually renders

  statCards = [
    { key: 'totalDoctors', label: 'Total Doctors', icon: 'fa-user-doctor', color: '#4f46e5' },
    { key: 'totalPatients', label: 'Total Patients', icon: 'fa-hospital-user', color: '#0ea5e9' },
    { key: 'todaysAppointments', label: "Today's Appointments", icon: 'fa-calendar-day', color: '#f59e0b' },
    { key: 'completedAppointments', label: 'Completed', icon: 'fa-circle-check', color: '#10b981' },
    { key: 'pendingAppointments', label: 'Pending', icon: 'fa-clock', color: '#8b5cf6' },
    { key: 'cancelledAppointments', label: 'Cancelled', icon: 'fa-circle-xmark', color: '#ef4444' },
  ];

  chartData: ChartData<'doughnut'> = {
    labels: ['Completed', 'Pending', 'Cancelled'],
    datasets: [{
      data: [0, 0, 0],
      backgroundColor: ['#10b981', '#8b5cf6', '#ef4444'],
      borderWidth: 0,
      hoverOffset: 8
    }]
  };

  chartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: { padding: 16, usePointStyle: true, font: { size: 12 } }
      }
    }
  };

  ngOnInit(): void {
    this.loadDashboard();
  }

 private loadDashboard(): void {
  console.log('%c[Dashboard] loadDashboard() started', 'color: orange');

  let statsLoaded = false;
  let appointmentsLoaded = false;

  const tryFinishLoading = () => {
    console.log('%c[Dashboard] tryFinishLoading — stats:', 'color: blue', statsLoaded, 'appts:', appointmentsLoaded);
    if (statsLoaded && appointmentsLoaded) {
      console.log('%c[Dashboard] BOTH LOADED — setting loading = false', 'color: green; font-weight: bold');
      this.loading = false;
      this.cdr.detectChanges();
    }
  };

  this.http.get<DashboardStats>(`${environment.apiUrl}/dashboard/stats`).subscribe({
    next: (data) => {
      console.log('%c[Dashboard] stats SUCCESS', 'color: green', data);
      this.stats = data;
      this.chartData = {
        ...this.chartData,
        datasets: [{
          ...this.chartData.datasets[0],
          data: [data.completedAppointments, data.pendingAppointments, data.cancelledAppointments]
        }]
      };
      statsLoaded = true;
      tryFinishLoading();
    },
    error: (err) => {
      console.log('%c[Dashboard] stats ERROR', 'color: red', err);
      statsLoaded = true;
      tryFinishLoading();
    }
  });

  this.appointmentService.getAll(0, 5).subscribe({
    next: (res) => {
      console.log('%c[Dashboard] appointments SUCCESS', 'color: green', res);
      this.recentAppointments = res.content;
      appointmentsLoaded = true;
      tryFinishLoading();
    },
    error: (err) => {
      console.log('%c[Dashboard] appointments ERROR', 'color: red', err);
      appointmentsLoaded = true;
      tryFinishLoading();
    }
  });
}

  getValue(key: string): number {
    if (!this.stats) return 0;
    return (this.stats as any)[key] ?? 0;
  }

  get hasChartData(): boolean {
    return !!this.stats && (this.stats.completedAppointments + this.stats.pendingAppointments + this.stats.cancelledAppointments) > 0;
  }
}