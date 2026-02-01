import { Component, OnInit, ViewChild, AfterViewInit } from "@angular/core";
import { MatPaginator } from "@angular/material/paginator";
import { MatTableDataSource } from "@angular/material/table";
import { UserDashboardService } from "src/app/smart-tag-services/user-dashboard.service";
import {
  MatDialog,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from "@angular/material/dialog";
import { UserFormComponent } from "./user-form/user-form.component";
import { UserRolesDeleteComponent } from "../user-role-management/user-roles-delete/user-roles-delete.component";
import { NotificationService } from "src/app/core/services/notification.service";

// Define the User interface outside the component class
export interface User {
  nUserID: number;
  nUserGroupID: number;
  cFirstName: string;
  cLastName: string;
  username: string;
  role: string;
  cLevel: string;
  bDisabled: boolean;
  dEntedOn: string;
  nEntedBy: number;
  nEPF: number;
  cFtyCd: string;
  bSms: boolean;
  status: string;
  nProfileID: number;
  password: string;
  cEmail : string;
  cExtention : string;
  cRoleName : string;
  bActive : boolean;
  
}

@Component({
  selector: "app-user-dashboard",
  templateUrl: "./user-dashboard.component.html",
  styleUrls: ["./user-dashboard.component.css"],
})
export class UserDashboardComponent implements OnInit, AfterViewInit {
  dataSource = new MatTableDataSource<User>([]);
  columns = ["epfNo", "cFirstName", "cLastName", "role",  "action"];

  

  @ViewChild(MatPaginator) paginator: MatPaginator;

  constructor(
    private userDashboardService: UserDashboardService,
    private notification: NotificationService,
    public dialog: MatDialog
  ) {}

  ngOnInit(): void {
    console.log("User Dashboard Component");
    console.log("Table Columns:", this.columns); // Log the table columns
    this.userDashboardService.token = this.userDashboardService.assignToken();
    console.log("Token - UserDashbord :", this.userDashboardService.token);
    this.getUsers();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  addUser() {
    const dialogRef = this.dialog.open(UserFormComponent, {
      width: '400px',
      disableClose: true ,// Prevent closing when clicking outside
      data: { isEditMode: false,}
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('The dialog was closed');
      if (result) {
        this.getUsers(); // Refresh the data source
      }
    });
  }

  editUser(user: User) {
    // logic for editing the user
    
    console.log("Edit user:", user);
    console.log("User EPF No:", user.nEPF); // Log the EPF number
    const dialogRef = this.dialog.open(UserFormComponent, {
      width: '400px',
      disableClose: true ,// Prevent closing when clicking outside
      data: { isEditMode: true, user}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getUsers(); // Refresh the data source
      }
    });
  }


  usernameFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.toLowerCase();
    this.dataSource.filter = filterValue;
    this.dataSource.filterPredicate = (data: User, filter: string) =>
      data.username.toLowerCase().includes(filter);
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  epfFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim();
    const numericFilterValue = filterValue.replace(/\D/g, ''); // Remove non-digit characters

    this.dataSource.filterPredicate = (data: User, filter: string) => {
        return data.nEPF.toString().startsWith(filter);
    };

    this.dataSource.filter = numericFilterValue;
}

firstNameFilter(event: Event) {
  const filterValue = (event.target as HTMLInputElement).value.toLowerCase().trim();
  
  this.dataSource.filterPredicate = (data: User, filter: string) =>
      data.cFirstName.toLowerCase().includes(filter);
  
  this.dataSource.filter = filterValue;
  
  if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
  }
}

lastNameFilter(event: Event) {
  const filterValue = (event.target as HTMLInputElement).value.toLowerCase().trim();
  
  this.dataSource.filterPredicate = (data: User, filter: string) =>
      data.cLastName.toLowerCase().includes(filter);
  
  this.dataSource.filter = filterValue;
  
  if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
  }
}

roleFilter(event: Event) {
  const filterValue = (event.target as HTMLInputElement).value.toLowerCase().trim();
  
  this.dataSource.filterPredicate = (data: User, filter: string) =>
      data.role.toLowerCase().includes(filter);
  
  this.dataSource.filter = filterValue;
  
  if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
  }
}

statusFilter(event: Event) {
  const filterValue = (event.target as HTMLInputElement).value.toLowerCase().trim();

  this.dataSource.filterPredicate = (data: User, filter: string) => {
      return data.bActive.toString().toLowerCase().includes(filter);
  };

  this.dataSource.filter = filterValue;

  if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
  }
}

  selectUser(row: any) {
    // logic for handling row selection
  }

  
  deleteUser(user: User) {
    // logic for deleting the user
    console.log("Delete user:", user);
    console.log("User EPF No:", user.nEPF); // Log the EPF number

    const dialogRef = this.dialog.open(UserRolesDeleteComponent, {
      width: '250px',
      disableClose: true, // Prevent closing when clicking outside
      data: { 
        message: `Are you sure you want to delete this user?\nEPF Number: ${user.nEPF}\nName: ${user.cFirstName} ${user.cLastName}` 
      }
        });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Perform the delete action
        console.log('User deleted:', user);
      }
    });
  }


  private getUsers(): void {
    this.userDashboardService.getUsers().subscribe(
      (response: User[]) => {
        console.log("Users:", response);
        this.dataSource.data = response; // Set the data source
      },
      (error) => {
        console.error("Error:", error);
      }
    );
  }
}
