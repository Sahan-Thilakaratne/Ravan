import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LayoutComponent } from 'src/app/shared/layout/layout.component';

import { DayIncentiveEntryComponent } from './day-incentive-entry/day-incentive-entry.component';


import { BundleTrackingComponent } from './bundle-tracking/bundle-tracking.component';
import { CommonModule } from '@angular/common';
import { StyleMasterComponent } from './style-master/style-master.component';
import { RfidScanningComponent } from './rfid-scanning/rfid-scanning.component';
import { MasterLineComponent } from './master-line/master-line.component';
import { PendingBundlesComponent } from './pending-bundles/pending-bundles.component';
import { PendingRfidsComponent } from './pending-rfids/pending-rfids.component';
import { ReportComponent } from './report/report.component';
import { EmpRfidAssignmentComponent } from './emp-rfid-assignment/emp-rfid-assignment.component';
import { ClockingComponent } from './clocking/clocking.component';
import { PrintingComponent } from './printing/printing.component';

import { OffstandardLoginComponent } from './offstandard-login/offstandard-login.component';
import { OffStandGuard } from '../core/guards/off-stand.guard';
import { OffStandardRequestOptionsComponent } from './off-standard-request-options/off-standard-request-options.component';

import { TerminalInformationComponent } from './terminal-information/terminal-information.component';
import { OffStandardRequestManageComponent } from './off-standard-request-manage/off-standard-request-manage.component';
import { OffStandardRequestComponent } from './off-standard-request/off-standard-request.component';
import { ViewRFIDInfoComponent } from './view-rfid-info/view-rfid-info.component';
import { OffStandardLeaderComponent } from './off-standard-leader/off-standard-leader.component';
import { OffStandardUserPendingComponent } from './off-standard-user-pending/off-standard-user-pending.component';
import { EmpRfidPrintComponent } from './emp-rfid-print/emp-rfid-print.component';

import { BigScreenComponent } from './big-screen/big-screen.component';

import { UserRoleManagementComponent } from './user-role-management/user-role-management.component';
import { LineDetailsComponent } from './line-details/line-details/line-details.component';


const routes: Routes = [
  {


    path:'',
    component:LayoutComponent,
    children:[
      {
        path:'stylemaster',
        component:StyleMasterComponent
      },

      {
        path:'masterline',
        component:MasterLineComponent
      },
{ 
  path: 'bundletracking', component: BundleTrackingComponent 
},

{
  path: 'rfidScanning', component:RfidScanningComponent
},

{
  path: 'printing', component:PrintingComponent
},

{ path: 'pending-bundles', component:PendingBundlesComponent},

{ path: 'pending-rfid', component:PendingRfidsComponent},
{ path: 'reports', component:ReportComponent},

{ path: 'emp-rfid-assignment', component:EmpRfidAssignmentComponent},
{ path: 'emp-rfid-print', component:EmpRfidPrintComponent},
{ path: 'user-role-management', component:UserRoleManagementComponent},
{path:'line-details',component:LineDetailsComponent},



{path: 'day-incentive-entry', component:DayIncentiveEntryComponent},
{path: 'terminal-information', component:TerminalInformationComponent},

{ path: "clocking", component: ClockingComponent },

{path:"off-standard-login",component:OffstandardLoginComponent},

{path:"off-standard-requests-options",component:OffStandardRequestOptionsComponent, canActivate:[OffStandGuard]},

{path:"off-standard-requests-manage",component:OffStandardRequestManageComponent},

{path:"check-rfid",component:ViewRFIDInfoComponent},

{path:"off-standard-requests",component:OffStandardRequestComponent,canActivate:[OffStandGuard]}
,
{path:"pending-requests-leader",component:OffStandardLeaderComponent,canActivate:[OffStandGuard]},

{path:"pending-requests-user",component:OffStandardUserPendingComponent,canActivate:[OffStandGuard]},

{path:"big-screen",component:BigScreenComponent}

    ],
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class SmartTagRoutingModule { }


