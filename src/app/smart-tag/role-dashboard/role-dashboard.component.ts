
import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { AddRoleDialogComponent } from './add-role-dialog/add-role-dialog.component';
import { UserDashboardService } from 'src/app/smart-tag-services/user-dashboard.service';

export interface Role {
  RoleID: number;
  RoleName: string;
  RoleCode: string;
  OffStandardCategory: string;
  ProfileID: number;
}

@Component({
  selector: 'app-role-dashboard',
  templateUrl: './role-dashboard.component.html',
  styleUrls: ['./role-dashboard.component.css']
})
export class RoleDashboardComponent implements OnInit {

  dataSource = new MatTableDataSource<Role>([]);
  columns = ['roleID','roleName', 'action'];

  @ViewChild(MatPaginator) paginator: MatPaginator;

  constructor(public dialog: MatDialog,
              private userDashboardService: UserDashboardService
  ) {}

  ngOnInit(): void {
    this.userDashboardService.token = this.userDashboardService.assignToken();

    this.getRoles();
    console.log('Role Dashboard Component');
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }
  addRole() {
    const dialogRef = this.dialog.open(AddRoleDialogComponent, {
      width: '400px',
      disableClose: true, // Prevent closing the dialog by clicking outside,

      data: { isEditMode: false,}    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Handle the result from the dialog
        console.log('Role added:', result);
        // Add the new role to the dataSource
        //this.dataSource.data = [...this.dataSource.data, { role: result.roleName, numUsers: 0, status: 'Active' }];
      }
    });
  }


  


  selectRole(row: any) {
    // logic for handling row selection
  }

  editRole(role: Role) {
    // logic for editing the role
    console.log('Edit role:', role);

    const dialogRef = this.dialog.open(AddRoleDialogComponent, {
      width: '400px',
      disableClose: true, // Prevent closing the dialog by clicking outside
      data: { isEditMode: true, role }
      
    });

    console.log('Role:', role);
  }

  deleteRole(role: Role) {
    // logic for deleting the role
    console.log('Delete role:', role);
  }

  private getRoles(): void {
    this.userDashboardService.getUserRoles().subscribe((roles: any[]) => {
      this.dataSource.data = roles.map(role => ({
        RoleID: role.RoleID,
        RoleName: role.RoleName,
        RoleCode: role.RoleCode,
        OffStandardCategory: role.OffStandardCategory,
        ProfileID: role.ProfileID
      }));
      console.log('Roles:', this.dataSource.data);
    });
  }
}
