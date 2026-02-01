import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { UserDashboardService } from 'src/app/smart-tag-services/user-dashboard.service';

@Component({
  selector: 'app-add-role-dialog',
  templateUrl: './add-role-dialog.component.html',
  styleUrls: ['./add-role-dialog.component.css']
})
export class AddRoleDialogComponent implements OnInit {
  roleForm: FormGroup;
  menuNames: string[] = [];
  editMode: boolean;
  roleId: number;
  roleName = '';

  constructor(
    public dialogRef: MatDialogRef<AddRoleDialogComponent>,
    private fb: FormBuilder,
    private userDashboardService: UserDashboardService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    // Initialize component state from injected data
    this.editMode = data?.isEditMode ?? false;
    this.roleId = data?.role?.RoleID ?? null;
    this.roleName = data?.role?.RoleName ?? '';
    this.initializeForm(); // Initialize form with default values
  }

  ngOnInit(): void {
    // Assign token to the userDashboardService
    this.userDashboardService.token = this.userDashboardService.assignToken();
    console.log('Add Role Dialog Component');
    console.log('Edit mode:', this.editMode);
    console.log('Role ID:', this.roleId);
    // Load menus based on edit mode
    if (this.editMode) {
      this.loadMenusForEditMode();
    } else {
      this.loadMenusForCreateMode();
    }
  }

  // Initialize the form with default or provided menu data
  initializeForm(menuData?: any): void {
    const permissionsGroup = this.fb.group({});
    this.menuNames.forEach(menu => {
      permissionsGroup.addControl(menu, new FormControl(menuData ? menuData[menu] : false));
    });

    this.roleForm = this.fb.group({
      roleName: [menuData ? menuData.roleName : ''],
      active: [menuData ? menuData.active : true], // Default to active
      permissions: permissionsGroup
    });
  }

  // Load menus for edit mode and initialize form with fetched data
  loadMenusForEditMode(): void {
    this.userDashboardService.getUserMenusByRole(this.roleId).subscribe((menus: any[]) => {
      this.menuNames = Object.keys(menus[0]).filter(key => key !== 'ID' && key !== 'nRoleID');
      this.initializeForm(menus[0]);
      console.log('Role data:', menus[0]);
    });
  }

  // Load menus for create mode and initialize form with default values
  loadMenusForCreateMode(): void {
    this.userDashboardService.getUserMenus().subscribe((menus: any[]) => {
      this.menuNames = Object.keys(menus[0]);
      this.initializeForm();
    });
  }

  // Close the dialog
  onClose(): void {
    this.dialogRef.close();
  }

  // Handle form submission
  onSubmit(): void {
    if (this.roleForm.valid) {
      const formValue = this.roleForm.value;
      const menus = this.menuNames.map(menu => ({
        MenuName: menu,
        Status: formValue.permissions[menu] ? 1 : 0
      }));

      const payload = {
        nRoleID: this.roleId,
        menus: menus
      };

      console.log('Form value:', formValue);
      console.log('Payload:', payload);

      this.userDashboardService.updateUserMenus(payload).subscribe(response => {
        console.log('Update response:', response);
        this.dialogRef.close(formValue);
      });
    }
  }

  selectAll() {
    const permissions = this.roleForm.get('permissions') as FormGroup;
    Object.keys(permissions.controls).forEach(key => {
      permissions.get(key)!.setValue(true);
    });
  }
  
  deselectAll() {
    const permissions = this.roleForm.get('permissions') as FormGroup;
    Object.keys(permissions.controls).forEach(key => {
      permissions.get(key)!.setValue(false);
    });
  }
}