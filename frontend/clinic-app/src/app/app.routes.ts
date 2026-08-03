import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { DoctorListComponent } from './features/doctors/doctor-list/doctor-list.component';
import { DoctorFormComponent } from './features/doctors/doctor-form/doctor-form.component';
import { PatientListComponent } from './features/patients/patient-list/patient-list.component';
import { PatientFormComponent } from './features/patients/patient-form/patient-form.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { AppointmentListComponent } from './features/appointments/appointment-list/appointment-list.component';
import { AppointmentFormComponent } from './features/appointments/appointment-form/appointment-form.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { UnauthorizedComponent } from './pages/unauthorized/unauthorized.component';
import { ProfileComponent } from './features/profile/profile.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'unauthorized', component: UnauthorizedComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'doctors', component: DoctorListComponent, canActivate: [roleGuard(['ADMIN'])] },
      { path: 'doctors/new', component: DoctorFormComponent, canActivate: [roleGuard(['ADMIN'])] },
      { path: 'doctors/edit/:id', component: DoctorFormComponent, canActivate: [roleGuard(['ADMIN'])] },
      { path: 'patients', component: PatientListComponent, canActivate: [roleGuard(['ADMIN'])] },
      { path: 'patients/new', component: PatientFormComponent, canActivate: [roleGuard(['ADMIN'])] },
      { path: 'patients/edit/:id', component: PatientFormComponent, canActivate: [roleGuard(['ADMIN'])] },
      { path: 'appointments', component: AppointmentListComponent },
      { path: 'appointments/new', component: AppointmentFormComponent },
      { path: 'appointments/edit/:id', component: AppointmentFormComponent },
      { path: 'profile', component: ProfileComponent },
    ]
  },
  { path: '**', component: NotFoundComponent }
];