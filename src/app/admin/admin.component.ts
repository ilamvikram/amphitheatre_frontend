import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
})
export class AdminComponent {
  islogout: boolean = false;
  constructor(private router: Router) {}

  confirmLogout() {
    this.islogout = true;
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    this.router.navigate(['/login']);
    this.islogout = false;
  }

  logoutCancel() {
    this.islogout = false;
  }

  
}
