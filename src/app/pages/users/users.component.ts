import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { AuthService } from '../../services/auth.service';
import { User, UserRole } from '../../models/user.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  searchTerm = '';
  filterRole = 'all';

  constructor(private auth: AuthService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.users = this.auth.getAllUsers();
    this.applyFilter();
  }

  applyFilter(): void {
    let list = [...this.users];
    if (this.filterRole !== 'all') list = list.filter(u => u.role === this.filterRole);
    if (this.searchTerm) {
      const t = this.searchTerm.toLowerCase();
      list = list.filter(u =>
        u.fullName.toLowerCase().includes(t) ||
        u.username.toLowerCase().includes(t) ||
        u.email.toLowerCase().includes(t)
      );
    }
    this.filteredUsers = list;
  }

  setFilter(r: string): void { this.filterRole = r; this.applyFilter(); }

  changeRole(user: User): void {
    if (user.role === 'superadmin') return;
    const roles: UserRole[] = ['user', 'admin'];
    const options = roles.filter(r => r !== user.role);
    Swal.fire({
      title: 'Change Role',
      text: `Select new role for ${user.fullName}`,
      input: 'select',
      inputOptions: Object.fromEntries(options.map(r => [r, r.charAt(0).toUpperCase() + r.slice(1)])),
      showCancelButton: true,
      confirmButtonColor: '#1a3a5c',
      confirmButtonText: 'Update'
    }).then(r => {
      if (r.isConfirmed && r.value) {
        this.auth.updateUserRole(user.id, r.value as UserRole);
        this.load();
        Swal.fire({ icon: 'success', title: 'Role Updated!', timer: 1200, showConfirmButton: false });
      }
    });
  }

  deleteUser(user: User): void {
    if (user.role === 'superadmin') return;
    Swal.fire({
      title: 'Delete User?',
      text: `"${user.fullName}" will be permanently removed.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e74c3c',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Delete'
    }).then(r => {
      if (r.isConfirmed) {
        this.auth.deleteUser(user.id);
        this.load();
        Swal.fire({ icon: 'success', title: 'Deleted!', timer: 1200, showConfirmButton: false });
      }
    });
  }

  get counts() {
    return {
      total: this.users.length,
      superadmin: this.users.filter(u => u.role === 'superadmin').length,
      admin: this.users.filter(u => u.role === 'admin').length,
      user: this.users.filter(u => u.role === 'user').length
    };
  }
}
