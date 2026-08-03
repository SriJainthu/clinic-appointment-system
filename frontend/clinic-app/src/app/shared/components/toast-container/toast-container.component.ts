import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast-container.component.html',
  styleUrl: './toast-container.component.css'
})
export class ToastContainerComponent {

  readonly toastService = inject(ToastService);

  iconFor(type: string): string {

    switch (type) {

      case 'success':
        return 'fa-circle-check';

      case 'error':
        return 'fa-circle-xmark';

      case 'warning':
        return 'fa-triangle-exclamation';

      default:
        return 'fa-circle-info';

    }

  }

  titleFor(type: string): string {

    switch (type) {

      case 'success':
        return 'Success';

      case 'error':
        return 'Error';

      case 'warning':
        return 'Warning';

      default:
        return 'Information';

    }

  }

}