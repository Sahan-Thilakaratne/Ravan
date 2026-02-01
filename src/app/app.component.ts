import { Component, OnInit } from '@angular/core';
import { Router, RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component'; // Update the path as needed
import { DeviceRegisterComponent } from './smart-tag/deviceregister/deviceregister.component'; // Update the path as needed
import { CookieService } from 'ngx-cookie-service';

declare const Android: any;

@Component({
  selector: 'app-root',
  template: `
  
<router-outlet></router-outlet>
  `
})
export class AppComponent implements OnInit {
 
  cookieValue: string = '';
  deviceSerialNumber: string = '';

  constructor(
    private cookieService: CookieService,
    
    private router: Router) { }

  ngOnInit() {
    const cookieExists = this.cookieService.check('DEVICE_SERIAL');
    if (cookieExists) {
      this.cookieValue = this.cookieService.get('DEVICE_SERIAL');
      this.router.navigate(['/auth/login']);
    } else {
      this.router.navigate(['/device-register']);
    }

    if (typeof Android !== 'undefined') {
      Android.setSerialNumber(this.deviceSerialNumber);
    }
  }

  setSerialNumber(serialNumber: string) {
    this.deviceSerialNumber = serialNumber;
  }
}

// Define your routes
const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'device-register', component: DeviceRegisterComponent },
  
];

// Export the RouterModule with defined routes
export const routing = RouterModule.forRoot(routes);
