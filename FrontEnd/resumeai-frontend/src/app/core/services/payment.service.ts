import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateOrderRequest, CreateOrderResponse, PaymentTransaction, VerifyPaymentRequest } from '../models/payment.models';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private apiUrl = `${environment.apiUrl}/api/payments`;

  constructor(private http: HttpClient) {}

  createOrder(request: CreateOrderRequest): Observable<CreateOrderResponse> {
    return this.http.post<CreateOrderResponse>(`${this.apiUrl}/create-order`, request);
  }

  verifyPayment(request: VerifyPaymentRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify`, request);
  }

  getHistory(userId: number): Observable<PaymentTransaction[]> {
    return this.http.get<PaymentTransaction[]>(`${this.apiUrl}/history/${userId}`);
  }
}
