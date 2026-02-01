import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { BundleTrackingComponent } from './bundle-tracking/bundle-tracking.component';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import {MatCheckboxModule} from '@angular/material/checkbox'
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatButtonModule} from '@angular/material/button';
import { PendingBundlesComponent } from './pending-bundles/pending-bundles.component';
import { PendingRfidsComponent } from './pending-rfids/pending-rfids.component';
import { AssignRfidComponent } from './assign-rfid/assign-rfid.component';
import { SharedModule } from '../shared/shared.module';
import { FormsModule } from '@angular/forms';
import { MatGridListModule } from '@angular/material/grid-list';
import { StyleMasterComponent } from './style-master/style-master.component';
import { RfidScanningComponent } from './rfid-scanning/rfid-scanning.component';
import { SelectDropDownModule } from 'ngx-select-dropdown';
import { NgxFontAwesomeModule } from 'ngx-font-awesome';
import { NgxNumberSpinnerModule } from 'ngx-number-spinner';
import { MatSelectModule } from '@angular/material/select';
import { EmpRfidAssignmentComponent } from './emp-rfid-assignment/emp-rfid-assignment.component';
import { ClockingComponent } from './clocking/clocking.component';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ViewRFIDInfoComponent } from './view-rfid-info/view-rfid-info.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { UpdateScreenComponent } from './style-master/update-screen/update-screen.component';
import { MasterLineComponent } from './master-line/master-line.component';
import { ReportComponent } from './report/report.component';
import { MatRadioModule } from '@angular/material/radio';
import { SmartTagRoutingModule } from './smart-tag-routing.module';

import { SaveProgressComponent } from './rfid-scanning/save-progress/save-progress.component';

import { InsertScreenComponent } from './master-line/insert-screen/insert-screen.component';

import { ClockingConfirmationDialogComponent } from './clocking-confirmation-dialog/clocking-confirmation-dialog.component';

import { UpdateMasterLineComponent } from './master-line/update-master-line/update-master-line.component';

import { PrintingComponent } from './printing/printing.component';

import { OffstandardLoginComponent } from './offstandard-login/offstandard-login.component';
import { OffStandardRequestOptionsComponent } from './off-standard-request-options/off-standard-request-options.component';

import { TerminalInformationComponent } from './terminal-information/terminal-information.component';
import { OffStandardRequestManageComponent } from './off-standard-request-manage/off-standard-request-manage.component';
import { OffStandardRequestComponent } from './off-standard-request/off-standard-request.component';
import { OffStandardLeaderComponent } from './off-standard-leader/off-standard-leader.component';
import { OffStandardUserPendingComponent } from './off-standard-user-pending/off-standard-user-pending.component';
import { ClockingTransferDialogComponent } from './clocking-transfer-dialog/clocking-transfer-dialog.component';
import { EmpRfidPrintComponent } from './emp-rfid-print/emp-rfid-print.component';
import { MatAutocompleteModule } from '@angular/material/autocomplete';

import { BigScreenComponent } from './big-screen/big-screen.component';

import { UserRoleManagementComponent } from './user-role-management/user-role-management.component';
import { UserDashboardComponent } from './user-dashboard/user-dashboard.component';
import { UserFormComponent } from './user-dashboard/user-form/user-form.component';
import { RoleDashboardComponent } from './role-dashboard/role-dashboard.component';
import { AddRoleDialogComponent } from './role-dashboard/add-role-dialog/add-role-dialog.component';
import { UserRolesDeleteComponent } from './user-role-management/user-roles-delete/user-roles-delete.component';
import { PendingBundleComponent } from './bundle-tracking/pending-bundle/pending-bundle.component';
import { LineDetailsComponent } from './line-details/line-details/line-details.component';









@NgModule({

  declarations: [
    BundleTrackingComponent,

    StyleMasterComponent,
    PendingBundlesComponent, 
    PendingRfidsComponent, 
    AssignRfidComponent, 
    RfidScanningComponent, 
    ViewRFIDInfoComponent,
    UpdateScreenComponent, 
    MasterLineComponent, 
    ReportComponent,
    EmpRfidAssignmentComponent,
    ClockingComponent, 
    ClockingConfirmationDialogComponent, 
    SaveProgressComponent,
    InsertScreenComponent,
    PrintingComponent,
    PrintingComponent,
    TerminalInformationComponent,
    OffstandardLoginComponent,
    OffStandardRequestOptionsComponent,
    OffStandardRequestManageComponent,
    OffStandardRequestComponent,
    OffStandardLeaderComponent,
    OffStandardUserPendingComponent,
    UpdateMasterLineComponent,
    ClockingTransferDialogComponent,
    EmpRfidPrintComponent,
    BigScreenComponent,
    UserRoleManagementComponent,
    UserDashboardComponent,
    UserFormComponent,
    RoleDashboardComponent,
    AddRoleDialogComponent,
    UserRolesDeleteComponent,
    PendingBundleComponent,
    LineDetailsComponent    
  
  ],

  imports: [

    CommonModule,
    SmartTagRoutingModule,
    MatProgressBarModule,
    MatCardModule,
    MatTableModule,
    MatCheckboxModule,
    MatIconModule,
    MatInputModule,
    MatButtonModule ,
    SharedModule,
    MatFormFieldModule, 
    MatGridListModule,
    SelectDropDownModule,
    NgxFontAwesomeModule,
    NgxNumberSpinnerModule,
    MatGridListModule,
    MatSelectModule,
    FormsModule,
    MatSelectModule,
    MatDatepickerModule,
    MatRadioModule,
    MatAutocompleteModule
  ],
  exports: [BundleTrackingComponent,StyleMasterComponent],
  providers: [DatePipe]




})
export class SmartTagModule { }