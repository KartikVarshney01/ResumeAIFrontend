import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaymentService } from '../../core/services/payment.service';
import { AuthService } from '../../core/services/auth.service';
import { PaymentTransaction } from '../../core/models/payment.models';
import { NotificationService } from '../../core/services/notification.service';
import { ToastService } from '../../core/services/toast.service';

declare var Razorpay: any;

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './billing.html',
  styleUrls: ['./billing.scss']
})
export class Billing implements OnInit {
  transactions: PaymentTransaction[] = [];
  currentUser: any;
  loading = false;

  plans = [
    {
      name: 'Pro',
      price: 499,
      features: [
        'Unlimited Resumes', 
        'Premium Templates', 
        'Advanced AI Tools', 
        'Job Matching',
        'Priority Support',
        'Custom Themes'
      ],
      buttonText: 'Upgrade to Pro',
      isCurrent: false,
      popular: true
    }
  ];

  constructor(
    private paymentService: PaymentService,
    private authService: AuthService,
    private notificationService: NotificationService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadHistory();
    this.loadRazorpayScript();
    
    // Update current plan status based on user data
    if (this.currentUser?.subscriptionPlan === 'PREMIUM') {
      this.plans[0].isCurrent = false;
      this.plans[1].isCurrent = true;
      this.plans[1].buttonText = 'Current Plan';
    }
  }

  loadHistory(): void {
    if (this.currentUser) {
      this.paymentService.getHistory(this.currentUser.userId).subscribe({
        next: (res) => this.transactions = res,
        error: (err) => console.error('Error loading history', err)
      });
    }
  }

  loadRazorpayScript(): void {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
  }

  upgrade(plan: any): void {
    if (plan.price === 0 || plan.isCurrent) return;

    this.loading = true;
    this.paymentService.createOrder({
      userId: this.currentUser.userId,
      amount: plan.price,
      planName: plan.name
    }).subscribe({
      next: (res) => {
        this.initiateRazorpay(res, plan);
        this.loading = false;
      },
      error: (err) => {
        this.toastService.error('Failed to create order. Please try again.');
        this.loading = false;
      }
    });
  }

  initiateRazorpay(order: any, plan: any): void {
    const options = {
      key: order.keyId,
      amount: order.amount * 100, // Razorpay expects paise
      currency: order.currency,
      name: 'ResumeAI',
      description: `Upgrade to ${plan.name} Plan`,
      order_id: order.orderId,
      handler: (response: any) => {
        this.verifyPayment(response);
      },
      prefill: {
        name: this.currentUser.fullName,
        email: this.currentUser.email
      },
      theme: {
        color: '#6366f1'
      }
    };

    const rzp = new Razorpay(options);
    rzp.open();
  }

  verifyPayment(razorpayResponse: any): void {
    const request = {
      razorpayOrderId: razorpayResponse.razorpay_order_id,
      razorpayPaymentId: razorpayResponse.razorpay_payment_id,
      razorpaySignature: razorpayResponse.razorpay_signature
    };

    this.paymentService.verifyPayment(request).subscribe({
      next: () => {
        this.toastService.success('Payment successful! Your plan has been updated.');
        this.loadHistory();
        // Optionally refresh user profile to show premium status
        this.authService.getProfile().subscribe();
      },
      error: () => {
        this.toastService.error('Payment verification failed.');
      }
    });
  }
}
