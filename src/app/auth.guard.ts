import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { ClientService } from './shared/components/client.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard  {
  constructor(private auth: ClientService, private router: Router) {}

  canActivate(): boolean {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (token && role === 'admin') return true;
    this.router.navigate(['/login']);
    return false;
  }
}
