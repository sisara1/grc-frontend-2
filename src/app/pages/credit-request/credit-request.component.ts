import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';
import Swal from 'sweetalert2';

interface CreditRequest {
  id: string;
  applicantName: string;
  amount: number;
  purpose: string;
  duration: number;
  status: 'pending' | 'approved' | 'rejected' | 'under_review';
  submittedBy: string;
  submittedAt: string;
  notes?: string;
}

@Component({
  selector: 'app-credit-request',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavbarComponent],
  templateUrl: './credit-request.component.html',
  styleUrls: ['./credit-request.component.scss']
})
export class CreditRequestComponent implements OnInit {
  currentUser: User | null = null;
  requests: CreditRequest[] = [];
  filteredRequests: CreditRequest[] = [];
  showModal = false;
  form!: FormGroup;
  loading = false;
  filterStatus = 'all';

  constructor(private fb: FormBuilder, private auth: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.auth.getCurrentUser();
    this.loadMockData();
    this.applyFilter();
    this.buildForm();
  }

  get isAdmin(): boolean {
    return this.currentUser?.role === 'admin' || this.currentUser?.role === 'superadmin';
  }

  private buildForm(): void {
    this.form = this.fb.group({
      applicantName: [this.currentUser?.fullName || '', Validators.required],
      amount:        ['', [Validators.required, Validators.min(1000), Validators.max(10000000)]],
      purpose:       ['', [Validators.required, Validators.minLength(10)]],
      duration:      ['', [Validators.required, Validators.min(1), Validators.max(360)]],
      notes:         ['']
    });
  }

  private loadMockData(): void {
    const stored = localStorage.getItem('grc_credit_requests');
    if (stored) { this.requests = JSON.parse(stored); return; }
    this.requests = [
      { id: 'cr1', applicantName: 'John Smith',    amount: 50000,  purpose: 'Business expansion capital for new product line',  duration: 24, status: 'approved',     submittedBy: 'jsmith',   submittedAt: '2026-04-10' },
      { id: 'cr2', applicantName: 'Sarah Johnson',  amount: 120000, purpose: 'Equipment purchase for manufacturing facility',     duration: 36, status: 'under_review', submittedBy: 'sjohnson', submittedAt: '2026-04-18' },
      { id: 'cr3', applicantName: 'Ahmed Khalil',   amount: 25000,  purpose: 'Working capital for seasonal business operations',  duration: 12, status: 'pending',      submittedBy: 'akhalil',  submittedAt: '2026-04-22' },
      { id: 'cr4', applicantName: 'Maria Garcia',   amount: 75000,  purpose: 'Debt consolidation and refinancing',                duration: 48, status: 'rejected',     submittedBy: 'mgarcia',  submittedAt: '2026-03-30' },
      { id: 'cr5', applicantName: 'James Wilson',   amount: 200000, purpose: 'Real estate investment for commercial property',    duration: 120,status: 'pending',      submittedBy: 'jwilson',  submittedAt: '2026-04-28' }
    ];
    this.saveRequests();
  }

  private saveRequests(): void { localStorage.setItem('grc_credit_requests', JSON.stringify(this.requests)); }

  get f() { return this.form.controls; }

  applyFilter(): void {
    this.filteredRequests = this.filterStatus === 'all'
      ? [...this.requests]
      : this.requests.filter(r => r.status === this.filterStatus);
  }

  setFilter(s: string): void { this.filterStatus = s; this.applyFilter(); }

  openModal(): void { this.showModal = true; }
  closeModal(): void { this.showModal = false; }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    setTimeout(() => {
      const v = this.form.value;
      const newReq: CreditRequest = {
        id: 'cr' + Date.now(),
        ...v,
        status: 'pending',
        submittedBy: this.currentUser?.username || 'unknown',
        submittedAt: new Date().toISOString().split('T')[0]
      };
      this.requests.unshift(newReq);
      this.saveRequests();
      this.applyFilter();
      this.loading = false;
      this.showModal = false;
      this.buildForm();
      Swal.fire({ icon: 'success', title: 'Request Submitted!', text: 'Your credit request has been submitted for review.', confirmButtonColor: '#1a3a5c' });
    }, 500);
  }

  updateStatus(req: CreditRequest, status: CreditRequest['status']): void {
    const labels: Record<string, string> = { approved: 'Approve', rejected: 'Reject', under_review: 'Mark Under Review' };
    Swal.fire({
      title: `${labels[status]} Request?`,
      text: `Update status to "${status.replace('_', ' ')}" for ${req.applicantName}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: status === 'approved' ? '#27ae60' : status === 'rejected' ? '#e74c3c' : '#2980b9',
      confirmButtonText: 'Confirm'
    }).then(r => {
      if (r.isConfirmed) {
        const idx = this.requests.findIndex(x => x.id === req.id);
        this.requests[idx].status = status;
        this.saveRequests();
        this.applyFilter();
        Swal.fire({ icon: 'success', title: 'Status Updated!', timer: 1200, showConfirmButton: false });
      }
    });
  }

  formatCurrency(n: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
  }
}
