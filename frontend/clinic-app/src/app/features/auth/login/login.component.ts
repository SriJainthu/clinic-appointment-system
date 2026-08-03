import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  showPassword = false;
  isLoading = false;

  loginForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  get f() {
    return this.loginForm.controls;
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    if (this.isLoading) {
      return;
    }

    this.isLoading = true;

    const { username, password } = this.loginForm.getRawValue();

    this.authService.login({
      username: username!,
      password: password!
    }).subscribe({

      next: (response) => {

        this.isLoading = false;

        this.toast.success(`Welcome back, ${response.name}!`);

        this.router.navigate(['/dashboard']);

      },

      error: (err) => {

        this.isLoading = false;

        const message =
          err?.error?.message ||
          'Login failed. Please try again.';

        this.toast.error(message);

      }

    });

  }

}