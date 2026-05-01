import { Injectable } from '@angular/core';
import { User, UserRole } from '../models/user.model';

const USERS_KEY = 'grc_users';
const CURRENT_USER_KEY = 'grc_current_user';

@Injectable({ providedIn: 'root' })
export class AuthService {

  constructor() {
    this.initSuperAdmin();
  }

  private initSuperAdmin(): void {
    const users = this.getAllUsers();
    const hasSuperAdmin = users.some(u => u.role === 'superadmin');
    if (!hasSuperAdmin) {
      const superAdmin: User = {
        id: 'superadmin-001',
        username: 'superadmin',
        email: 'superadmin@grc.com',
        password: 'Admin@123',
        role: 'superadmin',
        fullName: 'Super Administrator',
        createdAt: new Date().toISOString()
      };
      users.push(superAdmin);
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  }

  getAllUsers(): User[] {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  }

  private saveUsers(users: User[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  getCurrentUser(): User | null {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  }

  login(username: string, password: string): { success: boolean; message: string } {
    const users = this.getAllUsers();
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) {
      return { success: false, message: 'Invalid username or password.' };
    }
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return { success: true, message: 'Login successful.' };
  }

  register(fullName: string, username: string, email: string, password: string): { success: boolean; message: string } {
    const users = this.getAllUsers();
    if (users.find(u => u.username === username)) {
      return { success: false, message: 'Username already taken. Please choose a different one.' };
    }
    if (users.find(u => u.email === email)) {
      return { success: false, message: 'Email address already registered.' };
    }
    const newUser: User = {
      id: 'user-' + Date.now(),
      username,
      email,
      password,
      role: 'user',
      fullName,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    this.saveUsers(users);
    return { success: true, message: 'Account created successfully!' };
  }

  logout(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getCurrentUser();
  }

  hasRole(role: UserRole | UserRole[]): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    if (Array.isArray(role)) return role.includes(user.role);
    return user.role === role;
  }

  updateUserRole(userId: string, role: UserRole): boolean {
    const users = this.getAllUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return false;
    users[idx].role = role;
    this.saveUsers(users);
    return true;
  }

  deleteUser(userId: string): boolean {
    const users = this.getAllUsers();
    const user = users.find(u => u.id === userId);
    if (!user || user.role === 'superadmin') return false;
    const updated = users.filter(u => u.id !== userId);
    this.saveUsers(updated);
    return true;
  }
}
