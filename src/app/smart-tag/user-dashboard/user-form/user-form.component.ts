import { Component, OnInit, Inject, EventEmitter, Output } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { UserDashboardService } from "src/app/smart-tag-services/user-dashboard.service";
import { NotificationService } from "src/app/core/services/notification.service";
import { ActivatedRoute } from "@angular/router";
import { Observable } from "rxjs";
import { map, startWith } from "rxjs/operators";
import { EmpRfidAssignmentService } from "src/app/smart-tag-services/emp-rfid-assignment.service";

@Component({
  selector: "app-user-form",
  templateUrl: "./user-form.component.html",
  styleUrls: ["./user-form.component.css"],
})
export class UserFormComponent implements OnInit {
  @Output() userCreated = new EventEmitter<any>();

  userForm: FormGroup;
  hidePassword = true;
  hideConfirmPassword = true;
  profiles: any[] = [];
  roleNames: string[] = [];
  allRoles: any[] = [];
  leadRoleNames: string[] = [];
  allLeadRoles: any[] = [];
  isEditMode: boolean;
  saveEnabled = false;
  currentUser: any;
  sortedEpfNumbers: any[] = [];
  employees: any[] = [];
  filteredEfpNumbers: Observable<any[]>;
  selectedEpfNumber: string | null = null;
  errorMessage: string = "";
  efpNumberForPrint: string = "";
  isValidEpfNumber: boolean = false;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<UserFormComponent>,
    private userDashboardService: UserDashboardService,
    private notification: NotificationService,
    private route: ActivatedRoute,
    private empRfidAssignmentService: EmpRfidAssignmentService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.isEditMode = data.isEditMode;
    this.currentUser = JSON.parse(localStorage.getItem("currentUser") || '{}');
  }

  async ngOnInit(): Promise<void> {
    this.empRfidAssignmentService.token = this.empRfidAssignmentService.assignToken();
    this.initializeForm();
    await this.loadInitialData();
    this.subscribeToFormChanges();
  }

  private async loadInitialData(): Promise<void> {
    await Promise.all([
      this.loadProfiles(),
      this.loadRoles(),
      this.loadLeadRoles(),
      this.loadEmployees()
    ]);
    if (this.isEditMode) {
      await this.loadUserData();
    }
  }

  private initializeForm(): void {
    this.userForm = this.fb.group({
      cFirstName: ["", Validators.required],
      cLastName: ["", Validators.required],
      username: ["", Validators.required],
      password: ["", Validators.required],
      role: [""],
      cEmail: [""],
      nEPF: ["", Validators.required],
      cExtention: [""],
      cMobileNo: [""],
      cFtyCd: ["", Validators.required],
      bActive: [true],
      bDisabled: [false],
      dEntedOn: [this.formatDateTime(new Date())],
      nEntedBy: [this.currentUser.UserID],
      bSms: [false],
      nProfileID: ["", Validators.required],
      LeadRoleName: [""],
      nLeadRoleID: [0, Validators.required],
      nUserGroupID: [""],
      cLevel: ["01"],
      cRank: [""],
      dEditedOn: [this.formatDateTime(new Date())],
      nEditedBy: [this.currentUser.UserID],
      dLastLogedOn: [this.formatDateTime(new Date())],
      bSupEnable: [false],
      cLginRFID: [null],
      nRoleID: [null],
      efpNumber: ["", [Validators.required, this.epfValidator]],
      leadRole: [''],
      roleObj: ['']
    });
  }

  private subscribeToFormChanges(): void {
    this.userForm.valueChanges.subscribe(() => {
      this.saveEnabled = this.userForm.dirty;
    });
  }

  private epfValidator = () => {
    return this.isValidEpfNumber ? null : { invalidEpf: true };
  };

  private async loadUserData(): Promise<void> {
    try {
      const users = await this.userDashboardService.getUsersByFactoryAndEPF("SFL", this.data.user.username).toPromise();
      const user = users[0];
      const transformedUser = this.transformUserData(user);
      this.userForm.patchValue(transformedUser);
      this.isValidEpfNumber = true; // Set the flag to true
      this.userForm.get("efpNumber")?.updateValueAndValidity(); // Update the form control's validity
      this.notification.openSuccessSnackBar("User data loaded successfully");
    } catch (error) {
      console.error("Error loading user data: ", error);
    }
  }
  private transformUserData(user: any): any {
    return {
      cFirstName: user.cFirstName?.trim() || "",
      cLastName: user.cLastName?.trim() || "",
      username: user.username || "",
      password: user.password || "",
      role: user.role || "",
      cEmail: user.cEmail || "",
      nEPF: user.nEPF || "",
      cExtention: user.cExtention || "",
      cMobileNo: user.cMobileNo || "",
      cFtyCd: user.cFtyCd?.trim() || "SFL",
      bSms: user.bSms || false,
      bActive: user.bActive !== null ? user.bActive : true,
      bDisabled: user.bDisabled !== null ? user.bDisabled : false,
      dEntedOn: this.formatDateTime(new Date()),
      nEntedBy: this.currentUser.UserID,
      nProfileID: user.nProfileID || "",
      nLeadRoleID: user.nLeadRoleID,
      LeadRoleName: user.LeadRoleName || "",
      efpNumber: user.nEPF || "",
      leadRole: this.allLeadRoles.find(role => role.nLeadRoleID === user.nLeadRoleID),
      roleObj: this.allRoles.find(role => role.RoleID === user.nRoleID)
    };
  }

  private async loadEmployees(): Promise<void> {
    try {
      const response = await this.empRfidAssignmentService.getEmployee().toPromise();
      this.employees = response;
      this.initializeFilter();
    } catch (error) {
      console.log(error);
    }
  }

  private initializeFilter(): void {
    this.filteredEfpNumbers = this.userForm.get("nEPF")!.valueChanges.pipe(
      startWith(""),
      map((value) => this._filter(value))
    );
  }

  private _filter(value: any): any[] {
    const filterValue = String(value).toLowerCase();
    return this.employees.filter((employee) =>
      employee.nEpf.toString().includes(filterValue)
    );
  }

  onOptionSelected(event: any): void {
    const selectedEpf = event.option.value;
    const selectedEmployee = this.employees.find(
      (emp) => emp.nEpf === selectedEpf
    );
    this.isValidEpfNumber = false;
    if (selectedEmployee) {
      this.isValidEpfNumber = true;
      this.efpNumberForPrint = selectedEmployee.nEpf ?? "";
      this.selectedEpfNumber = selectedEpf;
      this.userForm.get("efpNumber")?.setValue(selectedEmployee.nEpf);
      this.errorMessage = "";
      this.initializeFilter();
    }
  }

  onClose(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    if (this.userForm.valid) {
      const newUser = this.prepareNewUser();
      this.userDashboardService.createUser(newUser).subscribe(
        (response) => {
          this.userCreated.emit(newUser);
          this.dialogRef.close(true);
        },
        (error) => {
          console.error("Error creating user:", error);
        }
      );
    }
  }

  private prepareNewUser(): any {
    const leadRoleValue = this.userForm.get('leadRole')?.value;
    const roleValue = this.userForm.get('roleObj')?.value;
    return {
      ...this.userForm.value,
      cLevel: "01",
      bDisabled: false,
      nLeadRoleID: leadRoleValue.nLeadRoleID,
      LeadRoleName: leadRoleValue.cRoleName,
      role: roleValue.RoleName,
      nRoleID: roleValue.RoleID
    };
  }

  onProfileChange(event: any): void {
    const profileControl = this.userForm.get("nProfileID");
    if (profileControl) {
      profileControl.markAsDirty();
      profileControl.setValue(event.value);
      this.updateRoleNames(event.value);
    }
  }

  private updateRoleNames(profileId: number): void {
    this.roleNames =
      profileId === 2
        ? this.allRoles.map((role) => role.RoleName)
        : this.allRoles
            .filter((role) => role.RoleName === "Default")
            .map((role) => role.RoleName);
  }

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.hideConfirmPassword = !this.hideConfirmPassword;
  }

  private async loadProfiles(): Promise<void> {
    try {
      const data = await this.userDashboardService.getTerminalProfiles().toPromise();
      this.profiles = data;
    } catch (error) {
      console.error("Error fetching profiles:", error);
    }
  }

  private async loadRoles(): Promise<void> {
    try {
      const roles = await this.userDashboardService.getUserRoles().toPromise();
      this.allRoles = roles;
      this.roleNames = roles.map((role: any) => role.RoleName);
    } catch (error) {
      console.error("Error fetching roles", error);
    }
  }

  private async loadLeadRoles(): Promise<void> {
    try {
      const roles = await this.userDashboardService.getLeadRoles().toPromise();
      this.allLeadRoles = roles;
      this.leadRoleNames = roles.map((role: any) => role.cRoleName);
    } catch (error) {
      console.error("Error fetching roles", error);
    }
  }

  private formatDateTime(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  async onAutocompleteClosed(): Promise<void> {
    const enteredEpfNumber = this.userForm.get("nEPF")?.value;
    if (!enteredEpfNumber) {
      this.clearEpfNumber();
      return;
    }
    const enteredEpfNumberAsString = String(enteredEpfNumber).trim();
    const enteredEpfNumberAsNumber = Number(enteredEpfNumberAsString.replace(/^0+/, ''));
    const allEpfNumbers = this.employees.map((emp) => Number(emp.nEpf.trim()));
    this.sortedEpfNumbers = allEpfNumbers.sort((a, b) => a - b);
    this.isValidEpfNumber = allEpfNumbers.includes(enteredEpfNumberAsNumber);
    if (!this.isValidEpfNumber) {
      this.errorMessage = "Please select or enter a valid EPF number.";
      this.notification.openWarningSnackBar(
        "Ensure the EPF is included in the HRIS and Carder Master table."
      );
    } else {
      this.errorMessage = "";
      this.selectedEpfNumber = enteredEpfNumberAsString;
      this.userForm.get("efpNumber")?.setValue(enteredEpfNumberAsNumber);
    }
    this.userForm.get("efpNumber")?.updateValueAndValidity();
    this.isValidEpfNumber = false;
  }

  clearEpfNumber(): void {
    this.userForm.get("nEPF")?.setValue("");
    this.userForm.get("efpNumber")?.setValue("");
    this.isValidEpfNumber = false;
    this.errorMessage = "";
  }
}