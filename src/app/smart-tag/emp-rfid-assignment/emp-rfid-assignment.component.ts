// Import necessary modules from Angular and other services
import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
  ChangeDetectorRef,
  Inject,
} from "@angular/core";
import {
  FormGroup,
  FormControl,
  Validators,
  AbstractControl,
} from "@angular/forms";
import { NotificationService } from "src/app/core/services/notification.service";
import { EmpRfidAssignmentService } from "src/app/smart-tag-services/emp-rfid-assignment.service";
import { map, startWith } from "rxjs/operators";
import { Observable, of } from "rxjs";
import {
  MatDialog,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from "@angular/material/dialog";
import { ClockingConfirmationDialogComponent } from "../clocking-confirmation-dialog/clocking-confirmation-dialog.component";

// Declare global variables
let newEpfData: any[] = [];
let isLoading = true;

// Component metadata
@Component({
  selector: "app-emp-rfid-assignment",
  templateUrl: "./emp-rfid-assignment.component.html",
  styleUrls: ["./emp-rfid-assignment.component.css"],
})

// Component class
export class EmpRfidAssignmentComponent implements OnInit, AfterViewInit {
  @ViewChild("rfidTag") rfidTag!: ElementRef;
  @ViewChild("rfidInput") rfidInput!: ElementRef;

  // Declare component variables
  empRfidForm: FormGroup = new FormGroup({});
  efpNumbers: string[] = [];
  deltaTime: number = 0;
  maxTime: number = 100;
  assignedRfid: string = "";
  textArr: number[] = [];
  isHuman: boolean = false;
  filteredEfpNumbers: Observable<string[]> = of([]);
  selectedEfpNumberInDropdown: string = "";
  selectedName: string = "";
  selectedRfid: string = "";
  // assignFactory: string = "SFL";

  //variable to store selected data from dropdown and selected epf number
  selectedDataStore: any;
  selectedEpfNumberStore: string = "";

  factoryCode : string = "";
  terminalId : string = "";
   lineId : string = "";
   EpfNo: string = "";


  // Component constructor
  constructor(
    private notification: NotificationService,
    private empRfidAssignmentService: EmpRfidAssignmentService,
    private changeDetector: ChangeDetectorRef,
    public dialog: MatDialog
  ) {}

  // OnInit lifecycle hook
  ngOnInit(): void {

        // Retrieve the currentUser object as a JSON string from Local Storage
const currentUserJson = localStorage.getItem("currentUser");

if (currentUserJson) {
  // Parse the JSON string back into an object
  const currentUser = JSON.parse(currentUserJson);

  // Access the FactoryCode value
  this.factoryCode = currentUser.FactoryCode;
  this.terminalId = currentUser.asset;
   this.lineId = currentUser.LineID;

  console.log("FactoryCodes Using In Star :", this.factoryCode);
} else {
  console.log("No currentUser found in Local Storage.");
}


    this.empRfidAssignmentService.token =
      this.empRfidAssignmentService.assignToken();
    this.initializeForm();
    this.loadData();
    this.updateFilteredEfpNumbers();
    //this.checkRFIDValidity("0a00acee44")


  }

  // Filter function for efpNumbers
  private _filter(value: string): string[] {
    const filterValue = (value || "").toLowerCase();
    return this.efpNumbers.filter((option) =>
      option.toLowerCase().includes(filterValue)
    );
  }

  // AfterViewInit lifecycle hook
  ngAfterViewInit(): void {
    this.subscribeToEfpNumberChanges();
  }

  // Initialize form controls
  initializeForm(): void {
    console.log("Factory Code555: ", this.factoryCode);
    this.empRfidForm = new FormGroup({
      factory: new FormControl(
        { value: this.factoryCode, disabled: true },
        Validators.required
      ),
      efpNumber: new FormControl(null, [
        Validators.required,
        this.efpNumberValidator.bind(this),
      ]),
      name: new FormControl({ value: "", disabled: true }, Validators.required),
      line: new FormControl({ value: "", disabled: true }, Validators.required),
      rfidTag: new FormControl(
        { value: "", disabled: true },
        Validators.required
      ),
    });
  }

  // Load data from service
  async loadData(): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.empRfidAssignmentService.getEmployee().subscribe((data: any[]) => {
        newEpfData = data;
        this.efpNumbers = [
          ...data.map((item: any) => item.nEpf.toString().trim()),
        ];
        this.updateFilteredEfpNumbers();
        this.changeDetector.detectChanges();
        resolve(data);
      }, reject);
    });
  }

  updateNewRfid() {
    console.log("hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh");
    console.log("RFID in updateNewRfid: ", this.assignedRfid);
    console.log("Selected EPF in dropdown: ", this.selectedEfpNumberInDropdown);

    this.empRfidAssignmentService
      .updateEmployeeRfid(this.EpfNo, this.assignedRfid)
      .subscribe(
        (data) => {
          console.log("updateNewRfid service");
          console.log(data);
          console.log("-------------------------.",this.EpfNo);
          console.log("RFID is updated.");
          //this.notification.openSnackBar("RFID is updated.");

          //update dropdown with new data
          this.loadData();
        },
        (error) => {
          console.error("Error updating RFID", error);
        }
      );
  }

  // Subscribe to changes in efpNumber form control
  subscribeToEfpNumberChanges(): void {
    this.empRfidForm
      .get("efpNumber")
      ?.valueChanges.subscribe((selectedEfpNumber) => {
        let selectedData = newEpfData.find((data) => {
          const nEpfString =
            data.nEpf != null ? data.nEpf.toString().trim() : "";
          const selectedEfpNumberString =
            selectedEfpNumber != null
              ? selectedEfpNumber.toString().trim()
              : "";
          return nEpfString === selectedEfpNumberString;
        });
        console.log("Selected Data: ", selectedData);
        console.log(selectedData);

        //store selected data and selected epf number
        this.selectedDataStore = selectedData;
        this.selectedEpfNumberStore = selectedEfpNumber;

        if (selectedData) {
          this.getEmployeeByEPF(selectedEfpNumber, this.factoryCode);
          this.selectedEfpNumberInDropdown = selectedEfpNumber;
          console.log(
            "Selected EPF in subscribeToEfpNumberChanges: ",
            selectedEfpNumber
          );
          console.log("Selected EPF 222222222222222222: ", this.selectedEfpNumberInDropdown);
          this.empRfidForm.get("rfidTag")?.enable(); // Enable RFID input if valid EPF is selected

        }else {
          this.empRfidForm.controls["name"].setValue("");
          this.empRfidForm.controls["line"].setValue("");
          this.empRfidForm.get("rfidTag")?.disable(); // Disable RFID input if no valid EPF is selected

        }

        //if epf number is not selected then clear the name and line
        if (!selectedEfpNumber) {
          this.empRfidForm.controls["name"].setValue("");
          this.empRfidForm.controls["line"].setValue("");
        }

        //if enterd epf number is not in the list then clear the name and line and show notification
        if (!selectedData && selectedEfpNumber) {
          this.notification.openSnackBar("Please select valid EPF number");
          this.empRfidForm.controls["name"].setValue("");
          this.empRfidForm.controls["line"].setValue("");
        }
      });

    this.empRfidForm.get("efpNumber")?.valueChanges.subscribe((value) => {
      if (value && this.efpNumbers.includes(value.trim())) {
        this.empRfidForm.get("rfidTag")?.enable();
        if (this.rfidTag) {
          this.rfidTag.nativeElement.focus();
          this.changeDetector.detectChanges(); // Manually trigger change detection

          this.rfidInput.nativeElement.focus();
        }
      } else {
        this.empRfidForm.get("rfidTag")?.disable();
      }
    });
  }

  // Update filteredEfpNumbers observable
  updateFilteredEfpNumbers(): void {
    this.filteredEfpNumbers =
      this.empRfidForm.get("efpNumber")?.valueChanges?.pipe(
        startWith(""),
        map((value) => this._filter(value))
      ) ?? of([]);
  }

  // Submit RFID form
  validateAndResetRfidInput(): void {
    console.log("Array " + this.textArr);

    // Check if the array has more than one element to calculate the average without the first element
    if (this.textArr.length > 1) {
      const avg = this.calculateAverage(this.textArr);
      console.log("Average: ", avg);
      this.handleRfidValidation(avg > this.maxTime);
    } else {
      // Handle the case where the array has only one element or is empty
      this.showManualEntryError();
    }

    // Reset the array for the next input
    this.textArr = [];
  }

  // Calculate average of the array excluding the first element
  private calculateAverage(arr: number[]): number {
    return arr.slice(1).reduce((a, b) => a + b, 0) / (arr.length - 1);
  }

  // Handle RFID validation result
  private handleRfidValidation(isManualEntry: boolean): void {
    if (isManualEntry) {
      this.showManualEntryError();
    } else {
      console.log("RFID Number in submitrfid: -->", this.assignedRfid);
      this.isHuman = false;
    }
  }

  // Show error for manual entry and reset form
  private showManualEntryError(): void {
    this.notification.openSnackBar(
      "Please scan RFID card using the scanner. Do not enter numbers manually"
    );
    this.isHuman = true;
    this.resetFormAndDropdown();
  }

  // Measure time span between key presses
  measureTimeSpan(): void {
    if (this.deltaTime !== 0) {
      const now = new Date().getTime();
      const timeSpan = now - this.deltaTime;
    }

    this.deltaTime = new Date().getTime();
  }

  // Submit form
  async onSubmit(): Promise<void> {
    this.assignedRfid = this.empRfidForm.get("rfidTag")?.value;
    console.log("RFID in onSubmit: ", this.assignedRfid);

    this.validateAndResetRfidInput();
    if (this.empRfidForm.valid && !this.isHuman) {
      console.log("RFID NO: ", this.empRfidForm.get("rfidInput")?.value);
    
      console.log("onsubmit epf no: ", this.selectedEfpNumberInDropdown);
      this.EpfNo = this.selectedEfpNumberInDropdown;
      // Check if RFID is already assigned to an employee
      this.checkRfidAvailability(this.assignedRfid , this.EpfNo);

      this.resetFormAndDropdown();
    }
  }

  // Reset form and dropdown
  private resetFormAndDropdown(): void {
    this.empRfidForm.reset();
    this.empRfidForm.get("rfidTag")?.disable();
    this.updateFilteredEfpNumbers();
    this.changeDetector.detectChanges();
    //add factory value
    this.empRfidForm.get("factory")?.setValue(this.factoryCode);
  }

  private lastKeyPressTime: number | null = null;

  // Handle key down event
  onKeyDown(event: KeyboardEvent): void {
    const currentTime = new Date().getTime();

    if (event.key === "Backspace") {
      return;
    }

    if (event.key === "Enter" && !this.rfidInput.nativeElement.value) {
      this.notification.openSnackBar("Please scan RFID card");
      this.lastKeyPressTime = null;
      event.preventDefault(); // Prevent form submission or other default action
      return;
    }

    if (this.lastKeyPressTime !== null) {
      const timeDiff = currentTime - this.lastKeyPressTime;
      this.textArr.push(timeDiff);
    }

    if (event.key === "Enter" && this.rfidInput.nativeElement.value) {
      this.onSubmit()
      return;
    }

    this.lastKeyPressTime = currentTime;
  }

  // Validator for efpNumber form control
  private efpNumberValidator(
    control: AbstractControl
  ): { [key: string]: any } | null {
    const value = control.value?.trim();
    if (value && !this.efpNumbers.includes(value)) {
      return { invalidEfpNumber: true };
    }
    return null;
  }

  // Method to check if RFID is already in use | cStatus = 1 means already in use | cStatus = 0 means available
  checkRfidAvailability(rfid: string , epf :any): void {
    // console.log("RFID in checkRfidAvailability: ", rfid);
    // this.selectedEfpNumberInDropdown = epf;

    this.empRfidAssignmentService.checkEmployee(rfid).subscribe({
      next: (data) => {
        if (data[0].cStatus === 4) {
          console.log("RFID is available for assignment.");
          //this.notification.openSnackBar("RFID is available for assignment.");
          console.log("check availability epf no: ", this.selectedEfpNumberInDropdown);
          // Proceed with RFID assignment logic here
          this.updateNewRfid();
          this.assignedRfid = "";

          // Proceed with RFID assignment logic here
        } else if (data[0].cStatus == 2) {
          console.log(
            "RFID is already assigned to an employee. Do you want to reassign?"
          );
          // this.notification.openSnackBar(
          //   "RFID is already assigned to an employee. Do you want to reassign?"
          // );
          this.openConfirmationDialog();
          //set epf no to  already selected epf no
          this.empRfidForm.controls["efpNumber"].setValue(
            this.selectedEfpNumberInDropdown
          );
          console.log("Selected EPF 44444444444444444: ", this.selectedEfpNumberInDropdown);
          
        } else if (data[0].cStatus == 3) {
          //RFID already assign to bundle
          console.log("RFID is already assigned to an bundle");
          this.notification.openSnackBar(
            "RFID is already assigned to an bundle."
          );
          return;
        }
      },
      error: (error) => {
        console.error("Error checking RFID availability:", error);
        // Handle error scenario, e.g., show an error notification
      },
    });
  }

  openConfirmationDialog(): void {
    const dialogRef = this.dialog.open(ClockingConfirmationDialogComponent, {
      width: "250px",
      data: {
        message: `RFID ${this.assignedRfid} is already assigned to an employee. Do you want to reassign?`,
      },
    });
  
    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) { // Check specifically for true
        // User clicked "Yes", so update the RFID and then reset the form
        //open confirmation dialog epf no
        console.log("open confirmation dialog epf no: ", this.selectedEfpNumberInDropdown);
        this.updateNewRfid();
        console.log("this.updateNewRfid()");
        this.assignedRfid = "";
        this.resetFormAndDropdown(); // Reset the form here after updating RFID
      } else {
        // User clicked "No" or closed the dialog without selecting an option
        // Do not clear the form in this case
      }
    });
  }

  onOptionSelected() {
    // Focus the normal input field
    setTimeout(() => {
      this.rfidInput.nativeElement.focus();
    }, 500);
  }

  // method to get employee by EPF number
  getEmployeeByEPF(epf: string, factory: string): void {
    this.empRfidAssignmentService.getEmployeeByEPF(epf, factory).subscribe({
      next: (data) => {
        console.log("Employee details by EPF:", data);
        // Handle successful response, e.g., show employee details
        //update line and name in the form
        this.empRfidForm.controls["name"].setValue(
          data[0].cFirstName.trim() + " " + data[0].cLastName.trim()
        );
        console.log("Name: ", data[0].cFirstName);
        //cLastName
        console.log("Last Name: ", data[0].cLastName);
        this.empRfidForm.controls["line"].setValue(data[0].cLine);

        console.log("RFIDDDDD: ", data[0].cLginRFID);

        // if employee has already assigned rfid then show notification
        if (data[0].cLginRFID) {
          this.notification.openSnackBar(
            `RFID ${data[0].cLginRFID} is already assigned to EPF No. ${epf}`
          );
        }
      },
      error: (error) => {
        console.error("Error getting employee details by EPF:", error);
        // Handle error scenario, e.g., show an error notification
      },
    });
  }


  onAutocompleteClosed(): void {
    console.log('Autocomplete dropdown closed');
    // Add any additional logic here
    console.log("Selected EPF 333333333333333333: ", this.selectedEfpNumberInDropdown);

    // if epf no input filed value is not in the list then notify user
    if (!this.selectedDataStore && this.selectedEpfNumberStore) {
      this.notification.openSnackBar("Please select valid EPF number");
      this.empRfidForm.controls["name"].setValue("");
      this.empRfidForm.controls["line"].setValue("");
    }
    
  }

  clearEpfNumber() {
    this.empRfidForm.get('efpNumber')?.setValue('');
    this.resetFormAndDropdown();

  }
  

}
