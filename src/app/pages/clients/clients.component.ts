import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import Swal from 'sweetalert2';

interface Client {
  id: string;
  name: string;
  industry: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'pending';
  joinedAt: string;
}

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NavbarComponent],
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.scss']
})
export class ClientsComponent implements OnInit {
  clients: Client[] = [];
  filteredClients: Client[] = [];
  searchTerm = '';
  showModal = false;
  editingClient: Client | null = null;
  form!: FormGroup;
  loading = false;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initMockData();
    this.filteredClients = [...this.clients];
    this.buildForm();
  }

  private buildForm(c?: Client): void {
    this.form = this.fb.group({
      name:     [c?.name || '',     [Validators.required, Validators.minLength(2)]],
      industry: [c?.industry || '', Validators.required],
      email:    [c?.email || '',    [Validators.required, Validators.email]],
      phone:    [c?.phone || '',    Validators.required],
      status:   [c?.status || 'pending', Validators.required]
    });
  }

  private initMockData(): void {
    const stored = localStorage.getItem('grc_clients');
    if (stored) { this.clients = JSON.parse(stored); return; }
    this.clients = [
      { id: 'c1', name: 'Acme Corporation',    industry: 'Technology',  email: 'contact@acme.com',   phone: '+1 555-0100', status: 'active',   joinedAt: '2025-01-15' },
      { id: 'c2', name: 'Globex Industries',   industry: 'Finance',     email: 'info@globex.com',    phone: '+1 555-0200', status: 'active',   joinedAt: '2025-02-20' },
      { id: 'c3', name: 'Initech Solutions',   industry: 'Consulting',  email: 'hello@initech.com',  phone: '+1 555-0300', status: 'pending',  joinedAt: '2025-04-01' },
      { id: 'c4', name: 'Umbrella Corp',       industry: 'Healthcare',  email: 'corp@umbrella.com',  phone: '+1 555-0400', status: 'inactive', joinedAt: '2024-11-10' },
      { id: 'c5', name: 'Soylent Corp',        industry: 'Food & Bev',  email: 'info@soylent.com',   phone: '+1 555-0500', status: 'active',   joinedAt: '2025-03-08' }
    ];
    this.saveClients();
  }

  private saveClients(): void {
    localStorage.setItem('grc_clients', JSON.stringify(this.clients));
  }

  get f() { return this.form.controls; }

  filter(): void {
    const t = this.searchTerm.toLowerCase();
    this.filteredClients = this.clients.filter(c =>
      c.name.toLowerCase().includes(t) ||
      c.industry.toLowerCase().includes(t) ||
      c.email.toLowerCase().includes(t)
    );
  }

  openAdd(): void {
    this.editingClient = null;
    this.buildForm();
    this.showModal = true;
  }

  openEdit(c: Client): void {
    this.editingClient = c;
    this.buildForm(c);
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    setTimeout(() => {
      const v = this.form.value;
      if (this.editingClient) {
        const idx = this.clients.findIndex(c => c.id === this.editingClient!.id);
        this.clients[idx] = { ...this.editingClient, ...v };
      } else {
        this.clients.unshift({ id: 'c' + Date.now(), joinedAt: new Date().toISOString().split('T')[0], ...v });
      }
      this.saveClients();
      this.filteredClients = [...this.clients];
      this.loading = false;
      this.showModal = false;
      Swal.fire({ icon: 'success', title: this.editingClient ? 'Client updated!' : 'Client added!', timer: 1500, showConfirmButton: false });
    }, 400);
  }

  deleteClient(c: Client): void {
    Swal.fire({
      title: 'Delete Client?',
      text: `"${c.name}" will be permanently removed.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e74c3c',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Delete',
    }).then(r => {
      if (r.isConfirmed) {
        this.clients = this.clients.filter(x => x.id !== c.id);
        this.saveClients();
        this.filteredClients = [...this.clients];
        Swal.fire({ icon: 'success', title: 'Deleted!', timer: 1200, showConfirmButton: false });
      }
    });
  }
}
