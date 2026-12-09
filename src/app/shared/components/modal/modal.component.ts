import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isOpen) {
      <div class="modal-backdrop" (click)="close.emit()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{ title }}</h2>
            <button class="icon-btn" (click)="close.emit()">✕</button>
          </div>
          <div class="modal-body">
            <ng-content></ng-content>
          </div>
          <div class="modal-footer" *ngIf="showFooter">
            <button class="btn btn-secondary" (click)="close.emit()" [disabled]="isProcessing">Cancel</button>
            <button class="btn" [ngClass]="confirmClass" (click)="confirm.emit()" [disabled]="isProcessing">
              {{ isProcessing ? 'Processing...' : confirmText }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-backdrop { position: fixed; inset: 0; background: rgba(11,25,48,0.5); backdrop-filter: blur(4px); display: grid; place-items: center; z-index: 1000; animation: fadeIn 0.2s ease-out; }
    .modal-card { background: white; border-radius: 16px; width: 100%; max-width: 480px; box-shadow: 0 20px 40px rgba(0,0,0,0.2); animation: scaleIn 0.2s ease-out; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid var(--border, #E2E8F0); }
    .modal-header h2 { font-size: 18px; margin: 0; }
    .icon-btn { background: transparent; border: none; font-size: 18px; cursor: pointer; color: var(--text-muted, #64748B); }
    .modal-body { padding: 24px; }
    .modal-footer { padding: 16px 24px; border-top: 1px solid var(--border, #E2E8F0); display: flex; justify-content: flex-end; gap: 12px; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes scaleIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  `]
})
export class ModalComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() confirmText = 'Confirm';
  @Input() confirmClass = 'btn-primary';
  @Input() showFooter = true;
  @Input() isProcessing = false;
  
  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<void>();
}