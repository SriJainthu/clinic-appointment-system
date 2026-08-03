import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles: string[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent {

  private authService = inject(AuthService);

  readonly navItems: NavItem[] = [
    {
      label: 'Dashboard',
      icon: 'fa-gauge-high',
      route: '/dashboard',
      roles: ['ADMIN', 'DOCTOR', 'PATIENT']
    },
    {
      label: 'Doctors',
      icon: 'fa-user-doctor',
      route: '/doctors',
      roles: ['ADMIN']
    },
    {
      label: 'Patients',
      icon: 'fa-hospital-user',
      route: '/patients',
      roles: ['ADMIN']
    },
    {
      label: 'Appointments',
      icon: 'fa-calendar-check',
      route: '/appointments',
      roles: ['ADMIN', 'DOCTOR', 'PATIENT']
    },
    {
      label: 'Profile',
      icon: 'fa-user-gear',
      route: '/profile',
      roles: ['ADMIN', 'DOCTOR', 'PATIENT']
    }
  ];

  get role(): string {
    return this.authService.getRole() ?? '';
  }

  get visibleNavItems(): NavItem[] {
    return this.navItems.filter(item =>
      item.roles.includes(this.role)
    );
  }

}