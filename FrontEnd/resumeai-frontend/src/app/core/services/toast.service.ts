import { Injectable } from '@angular/core';
import { BehaviorSubject, filter } from 'rxjs';

export interface Toast {
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  id: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private toasts = new BehaviorSubject<Toast[]>([]);
  toasts$ = this.toasts.asObservable();

  show(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info'): void {
    const id = Date.now();
    const newToasts = [...this.toasts.value, { message, type, id }];
    this.toasts.next(newToasts);

    setTimeout(() => {
      this.remove(id);
    }, 5000);
  }

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  remove(id: number): void {
    const newToasts = this.toasts.value.filter(t => t.id !== id);
    this.toasts.next(newToasts);
  }
}
