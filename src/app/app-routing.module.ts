import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';


const appRoutes: Routes = [

  {
    path: 'serial',
    loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule),
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule),
  },
  {
    path: 'dashboard',
    loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule),
    canActivate: [AuthGuard]
  },
  
  {
    path: 'account',
    loadChildren: () => import('./features/account/account.module').then(m => m.AccountModule),
    canActivate: [AuthGuard]
  },
  // {
  //   path: 'transferserialnumber',
  //   loadChildren: () => import('./smart-tag/deviceregister/deviceregister.module').then(m => m.DeviceregisterModule),
  //   canActivate: [AuthGuard]
  // },
  {
    path: 'login',
    loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule),
  },
  {
    path: 'device-register',
    loadChildren: () => import('./smart-tag/deviceregister/deviceregister.module').then(m => m.DeviceregisterModule),
  },
  {
    path: 'day-incentive-entry',
    loadChildren: () => import('./smart-tag/smart-tag.module').then(m => m.SmartTagModule),
  },
  {
    path: 'terminal-information',
    loadChildren: () => import('./smart-tag/smart-tag.module').then(m => m.SmartTagModule),
  },
  {
    path: 'smartTag',
    loadChildren: () => import('./smart-tag/smart-tag.module').then(m => m.SmartTagModule),
  },
 
 

  // {
  //   path: 'exceptions',
  //   loadChildren: () => import('./features/exceptions/exceptions.module').then(m => m.ExceptionsModule),
  //   canActivate: [AuthGuard]
  // },
  
  {
    path: '**',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(appRoutes)
  ],
  exports: [RouterModule],
  providers: []
})
export class AppRoutingModule { }
