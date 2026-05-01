import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {
  currentUser: User | null = null;

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    // Re-read on every navigation
    this.router.events.subscribe(() => {
      this.currentUser = this.auth.getCurrentUser();
    });
    this.currentUser = this.auth.getCurrentUser();
  }

  get isLoggedIn(): boolean { return !!this.currentUser; }
  get isAdmin(): boolean { return this.currentUser?.role === 'admin' || this.currentUser?.role === 'superadmin'; }
  get isSuperAdmin(): boolean { return this.currentUser?.role === 'superadmin'; }

  getRoleBadge(): string {
    if (!this.currentUser) return '';
    const badges: Record<string, string> = {
      superadmin: 'Super Admin',
      admin: 'Admin',
      user: 'User'
    };
    return badges[this.currentUser.role] || '';
  }

  logout(): void {
    Swal.fire({
      title: 'Logout?',
      text: 'Are you sure you want to sign out?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#1a3a5c',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, sign out',
      cancelButtonText: 'Cancel'
    }).then(result => {
      if (result.isConfirmed) {
        this.auth.logout();
        this.currentUser = null;
        this.router.navigate(['/login']);
      }
    });
  }
}
