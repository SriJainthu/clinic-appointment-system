import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  Output
} from '@angular/core';

import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.css'
})
export class ConfirmDialogComponent {

  @Input() isOpen = false;

  @Input() title = 'Are you sure?';

  @Input() message = 'This action cannot be undone.';

  @Input() confirmLabel = 'Delete';

  @Output() confirmed = new EventEmitter<void>();

  @Output() cancelled = new EventEmitter<void>();

  /**
   * Close dialog using ESC key
   */
  @HostListener('document:keydown.escape')
  onEscape(): void {

    if (this.isOpen) {
      this.onCancel();
    }

  }

  /**
   * User confirmed action
   */
  onConfirm(): void {

    this.confirmed.emit();

    this.isOpen = false;

  }

  /**
   * User cancelled action
   */
  onCancel(): void {

    this.cancelled.emit();

    this.isOpen = false;

  }

}