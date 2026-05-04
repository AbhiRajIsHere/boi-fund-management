import { Injectable } from '@angular/core';
import {
  CanActivate,
  Router,
  UrlTree,
} from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class LoginGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(): boolean | UrlTree {
    const token = localStorage.getItem('authToken');
    if (token) {
      // ✅ Redirect to a default route based on role or dashboard
      return this.router.parseUrl('/pages'); 
    }
    return true; // allow access to login if not authenticated
  }
}
