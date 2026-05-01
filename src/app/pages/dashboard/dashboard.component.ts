import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, NavbarComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  stats: { label: string; value: number; icon: string; color: string; bg: string }[] = [];
  recentActivity = [
    { icon: 'bi-shield-check', text: 'Risk assessment completed for Q2 2026', time: '2 hours ago', color: '#27ae60' },
    { icon: 'bi-file-earmark-text', text: 'New credit request submitted by Ahmed K.', time: '4 hours ago', color: '#2980b9' },
    { icon: 'bi-person-plus', text: 'New user registered: sarah.johnson', time: '6 hours ago', color: '#8e44ad' },
    { icon: 'bi-exclamation-triangle', text: 'Compliance deadline approaching – ISO 27001', time: '1 day ago', color: '#e67e22' },
    { icon: 'bi-check2-circle', text: 'Client onboarding completed – Acme Corp', time: '2 days ago', color: '#27ae60' }
  ];

  constructor(private auth: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.auth.getCurrentUser();
    this.buildStats();
  }

  private buildStats(): void {
    const allUsers = this.auth.getAllUsers();
    this.stats = [
      { label: 'Total Users', value: allUsers.length, icon: 'bi-people-fill', color: '#1a3a5c', bg: '#eaf0f8' },
      { label: 'Active Clients', value: 48, icon: 'bi-building', color: '#2980b9', bg: '#eaf3fb' },
      { label: 'Pending Requests', value: 12, icon: 'bi-credit-card-2-front', color: '#e67e22', bg: '#fdf3e7' },
      { label: 'Compliance Score', value: 92, icon: 'bi-patch-check-fill', color: '#27ae60', bg: '#eafaf1' }
    ];
  }

  get greeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  }

  get isAdmin(): boolean {
    return this.currentUser?.role === 'admin' || this.currentUser?.role === 'superadmin';
  }
}
