import { Component, OnInit, ChangeDetectorRef, OnDestroy, AfterViewInit, Input } from '@angular/core';
import { MediaMatcher } from '@angular/cdk/layout';
import { timer } from 'rxjs';
import { Subscription } from 'rxjs';

import { AuthenticationService } from 'src/app/core/services/auth.service';
import { SpinnerService } from '../../core/services/spinner.service';
import { AuthGuard } from 'src/app/core/guards/auth.guard';
import { MatMenuTrigger } from '@angular/material/menu';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ViewRFIDInfoComponent } from 'src/app/smart-tag/view-rfid-info/view-rfid-info.component';
import { UserMenuService } from '../../smart-tag-services/user-menu.service';

@Component({
    selector: 'app-layout',
    templateUrl: './layout.component.html',
    styleUrls: ['./layout.component.css'],
    animations: [
        trigger('expand', [
          state('collapsed', style({ maxHeight: '0' })),
          state('expanded', style({ maxHeight: '1000px' })), // Adjust the max height as needed
          transition('collapsed => expanded', animate('300ms ease-in')),
          transition('expanded => collapsed', animate('300ms ease-out')),
        ]),
      ],
})
export class LayoutComponent implements OnInit, OnDestroy, AfterViewInit {
    @Input() menus: any[];
    //@ViewChild('exceptionsMenuTrigger') exceptionsMenuTrigger!: MatMenuTrigger;
    panelState = 'collapsed';
    expandPanel() {
        this.panelState = this.panelState === 'expanded' ? 'collapsed' : 'expanded';
      }

    private _mobileQueryListener: () => void;
    mobileQuery: MediaQueryList;
    showSpinner: boolean = false;
    userName: string = "";
    isAdmin: boolean = false;
    
    private autoLogoutSubscription: Subscription = new Subscription;
    asset: string | null = null;
    constructor(private router: Router,private changeDetectorRef: ChangeDetectorRef,
        private media: MediaMatcher,
        public spinnerService: SpinnerService,
        private authService: AuthenticationService,
        private authGuard: AuthGuard,
        public dialog:MatDialog,
        private UserMenuService:UserMenuService
    ) {

        this.mobileQuery = this.media.matchMedia('(max-width: 1000px)');
        this._mobileQueryListener = () => changeDetectorRef.detectChanges();
        // tslint:disable-next-line: deprecation
        this.mobileQuery.addListener(this._mobileQueryListener);
    }

    public pid: number | null = null;
    RoleID: string
    ngOnInit(): void {
      

        setTimeout(() => {
          if (!this.RoleID){
            this.router.navigate(['/auth/login']);
          }
        }, 3000);

        const user = this.authService.getCurrentUser();

        this.isAdmin = user.isAdmin;
        this.userName = user.fullName;
        
        // Auto log-out subscription
        const timer$ = timer(2000, 5000);
        this.autoLogoutSubscription = timer$.subscribe(() => {
            this.authGuard.canActivate();
        });
        this.asset = this.getCookieValue('DEVICE_SERIAL');
        // this.checkUserLoggedIn();
        this.checkUsersLoggedIn();
        const currentUserJson = localStorage.getItem("currentUser");
        const currentUser = currentUserJson ? JSON.parse(currentUserJson) : null;
        this.pid = currentUser ? currentUser.ProfileID : null;
        
   
   
        setTimeout(() => {
          this.loadMenus();
        }, 500);
        
      }


  

     
      isPID(...values: number[]): boolean {
        return values.includes(this.pid ?? -1);
      }
  
      checkUsersLoggedIn(): Promise<void> {
        return new Promise((resolve, reject) => {
            const currentUser = localStorage.getItem('currentUser');
            if (!currentUser) {
                this.router.navigate(['/auth/login']);
                reject('User not logged in');
            } else {
                try {
                    const parsedUser = JSON.parse(currentUser);
                    if (parsedUser && parsedUser.token) { // Assuming the token is stored under the 'token' key
                        // console.log('User is logged in.');
                        resolve();
                    } else {
                        this.router.navigate(['/auth/login']);
                        reject('Invalid user data');
                        alert('Incorrect credentials, please try again.');
                    }
                } catch (error) {
                    console.error('Error parsing currentUser from localStorage', error);
                    this.router.navigate(['/auth/login']);
                    reject('Error parsing user data');
                }
            }
        });
    }

      checkUserLoggedIn(): Promise<void> {
        return new Promise((resolve, reject) => {
          const currentUser = localStorage.getItem('currentUser');
          let token: string | null = null;
          if(currentUser !== null){
            if (!token) {
             const parsedUser = JSON.parse(currentUser);
             token = parsedUser.token; 
                alert('Incorrect credentials, please try again.');
                this.router.navigate(['/auth/login']);
                reject('User not logged in');
            } else {
                // alert('Incorrect credentials, please try again.');
                // console.log('User is logged in.');
                alert('User Logged');
                resolve();
            }
          }
        });
    }
  

      getCookieValue(name: string): string | null {
          const nameLenPlus = (name.length + 1);
          return document.cookie.split(';').map(c => c.trim()).filter(cookie => {
              return cookie.substring(0, nameLenPlus) === `${name}=`;
          }).map(cookie => {
              return decodeURIComponent(cookie.substring(nameLenPlus));
          })[0] || null;
      } 
    


    isNavbarCollapsed = false;

    toggleNavbar() {
      this.isNavbarCollapsed = !this.isNavbarCollapsed;
    }

    ngOnDestroy(): void {
        // tslint:disable-next-line: deprecation
        this.mobileQuery.removeListener(this._mobileQueryListener);
        this.autoLogoutSubscription.unsubscribe();
    }

    ngAfterViewInit(): void {
        this.changeDetectorRef.detectChanges();
    }

    
    // Add  keyboard event listener to stop propagation in layout component
    stopEvent(event: Event): void {
        event.preventDefault();
        event.stopPropagation();
      }

      openDialogBox(){
        let dialogRef;

    
        dialogRef = this.dialog.open(ViewRFIDInfoComponent, { width: '90%'}); // For smaller screens
        dialogRef.afterClosed().subscribe(result => {

      
      });
    }
    
    loadMenus(): void {
      const currentUserJson = localStorage.getItem('currentUser');
      if (currentUserJson) {
        const currentUser = JSON.parse(currentUserJson);
        this.RoleID = currentUser.RoleID; // Access RoleID
        //console.log('RoleID:', this.RoleID);
      } else {
        console.warn('No current user found in local storage.');
      }
    
      // Subscribe to the observable returned by getMenus() and handle the response
      this.UserMenuService.getMenus(this.RoleID).subscribe({
        next: (data: any) => {
          // Assuming data is an array of menu objects, not data[0]
          this.menus = data;
          // console.log('Menus loaded:', this.menus);
        },
        error: (err: any) => {
          console.error('Error loading menus:', err);
        }
      });
    }
    

}
