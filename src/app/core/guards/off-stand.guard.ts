import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanDeactivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { AuthenticationService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class OffStandGuard implements CanActivate {
  

  constructor(private router: Router,
    private notificationService: NotificationService,
    private authService: AuthenticationService) { }

  canActivate() {

    const user = this.authService.getOffStandardUser();

    if (user.EmployeeEPF!=="") {
      
      console.log('user routing....')

      return true;
       
    }

    this.router.navigate(['/smartTag/off-standard-login']);

    return false;
  }
  
}
