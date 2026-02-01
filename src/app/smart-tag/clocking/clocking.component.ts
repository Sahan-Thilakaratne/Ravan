import {
  Component,
  OnInit,
  Input,
  ViewChild,
  ElementRef,
  AfterViewInit,
  HostListener,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { ClockingService } from "src/app/smart-tag-services/clocking.service";
import { ChangeDetectorRef } from "@angular/core";
import { EventEmitter } from "@angular/core";
import { Router } from "@angular/router";
import { ClockingTransferDialogComponent } from "../clocking-transfer-dialog/clocking-transfer-dialog.component";
import {
  MatDialog,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from "@angular/material/dialog";

@Component({
  selector: "app-my-component",
  templateUrl: "./clocking.component.html",
  styleUrls: ["./clocking.component.css"],
})
export class ClockingComponent implements OnInit, AfterViewInit {
  // HostListener listens for global events, here it listens for click events on the document
  @HostListener("document:click", ["$event"])
  onClick(event: MouseEvent): void {
    this.focusOnRfidInput(); // Focus on RFID input field when document is clicked
  }

  // ViewChild provides access to a child component, here it provides access to the RFID input field
  @ViewChild("rfidInput") rfidInput: ElementRef = Object();

  // Input properties are used to pass data from parent to child component
  @Input() line: string = "";
  @Input() numberOfEmployees: number = 0;
  @Input() rfidNumber: string = "";

  numberOfEmployeesChanged = new EventEmitter<number>();

  currentTime: string = "";
  empId: string = "";
  empName: string = "";
  status: string = "";
  time: string = "";
  rfidData: string = ""; //Temporary Storage for Correct RFID Number
  empRfid: string = "";

  factoryCode : string = "";
  terminalId : string = "";
   lineId : string = "";
   profile : string = "";
   section : string = "";

  displayedColumns: string[] = ["empId", "empName", "clockedInTime"];
  dataSource: MatTableDataSource<any>;

  constructor(
    private clockingService: ClockingService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    public dialog: MatDialog

  ) {
    this.dataSource = new MatTableDataSource<any>([]);
    this.updateTime();
    setInterval(() => this.updateTime(), 1000); // Update time every second
  }

  ngAfterViewInit() {
    this.focusOnRfidInput(); // Focus on RFID input field after view initialization
  }

  onChangeRFID(event: any) {
    this.rfidNumber = event.target.value; // Update RFID number when it changes
    this.focusOnRfidInput(); // Focus on RFID input field after change
  }

  // This function is used to focus on the RFID input field
  focusOnRfidInput(): void {
    this.rfidInput.nativeElement.focus();
  }

  // This function is used to update the clocking history
  updateClockingHistory(): void {
    console.log("Updating clocking history...");

    this.clockingService.postAndGetLatestClockingHistory(Number(this.terminalId),Number(this.rfidData) ).subscribe(
      (data) => {
        this.updateDataSource(data);
        this.cdr.detectChanges(); // Manually trigger change detection
      },
      (error) => {
        console.log("Error", error);
      }
    );
  }

  // This function is used to submit the RFID
  submitRFID() {
    // this.rfidData = this.rfidNumber;
    console.log("RFID Data in SubmitRFID", this.rfidData);
    this.rfidNumber = "";

    this.clockingService.insertClocking(Number(this.terminalId), this.rfidData).subscribe(
      (response) => {
        console.log(this.rfidData + " from response");
        console.log("hhhhhhhhhhhhhhhhhhhhhhyyyyyyyyyyy " + Number(this.terminalId))
        console.log("Clocking information inserted successfully", response);

        // Update the latest clocking data after inserting new clocking data
        this.fetchLatestClockingData();

        this.updateClockingHistory(); // Fetch latest clocking history
        this.fetchLineEmployeeData();
      },
      (error) => {
        console.log(this.rfidData);
        console.error("Error inserting clocking information", error);
        this.rfidNumber = "";
      }
    );

    this.focusOnRfidInput();
  }

  ngOnInit(): void {
    // Retrieve the currentUser object as a JSON string from Local Storage
const currentUserJson = localStorage.getItem("currentUser");

if (currentUserJson) {
  // Parse the JSON string back into an object
  const currentUser = JSON.parse(currentUserJson);

  console.log("currentUser", currentUser);

  // Access the FactoryCode value
  this.factoryCode = currentUser.FactoryCode;
  this.terminalId = currentUser.asset;
   this.lineId = currentUser.LineID;
   this.profile = currentUser.profile;
    this.section = currentUser.section;

    this.clockingService.token = this.clockingService.assignToken();
    this.fetchLineEmployeeData();
    this.fetchLatestClockingData();
    this.updateClockingHistory();
    
  console.log("FactoryCodes Using In Star :", this.factoryCode);
  console.log("Terminal ID Using In Star :", this.terminalId);
  console.log("Line ID Using In Star :", this.lineId);
  console.log("Profile Using In Star :", this.profile);
  console.log("Section Using In Star :", this.section);
} else {
  console.log("No currentUser found in Local Storage.");
}
  }

  // This function is used to fetch line employee data
  private fetchLineEmployeeData(): void {
    console.log("fetchLineEmployeeData called");

    this.clockingService.postLineEmployee(Number(this.terminalId), Number(this.rfidData)).subscribe(
      (data) => {
        console.log("Success callback called");

        this.line = data[0].Line;
        this.numberOfEmployees = data[0].No_Of_Employee;
        //this.updateDataSource(data);
        console.log("About to log number of employees");
        console.log("number of employees", this.numberOfEmployees);
      },
      (error) => {
        console.log("Error callback called");

        console.log("Error", error);
        console.log("number of employees", this.numberOfEmployees);
      }
    );

    //console.log('number of employees', this.numberOfEmployees)
  }

  // This function is used to fetch the latest clocking data
  private fetchLatestClockingData(): void {
    //log terminal and rfid data
    console.log("Terminal in fetchLatestClockingData ", Number(this.terminalId));
    console.log("RFID fetchLatestClockingData", this.rfidData );
    this.clockingService.postLatestClocking(Number(this.terminalId), Number(this.rfidData)).subscribe(
      (data) => {
        if (data.length > 0) {
          this.empId = data[0].Emp_ID;
          this.empName = data[0].Emp_Name;
          this.status = data[0].Status;
          this.time = data[0].ClockTime;
          this.rfidData = data[0].Rfid;
          this.empRfid = data[0].Rfid;

          console.log("Latest clocking data", this.empRfid);
          this.cdr.detectChanges(); // Manually trigger change detection
        }
      },
      (error) => {
        console.log("Error", error);
      }
    );
  }

  // This function is used to update the data source
  private updateDataSource(data: any[]): void {
    this.dataSource.data = data.map((item: any) => ({
      empId: item.Emp_ID?.trim(),
      empName: item.Emp_Name?.trim(),
      clockedInTime: item?.ClockTime,
    }));
  }

  // This function is used to update the current time
  private updateTime() {
    const now = new Date();
    this.currentTime = `${this.formatTime(now)} | ${this.formatDate(now)}`; // Update current time
  }

  // This function is used to format the time
  private formatTime(date: Date): string {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const period = hours >= 12 ? "PM" : "AM";
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${formattedHours}:${formattedMinutes} ${period}`; // Format time
  }

  // This function is used to format the date
  private formatDate(date: Date): string {
    const options: Intl.DateTimeFormatOptions = {
      month: "short",
      day: "2-digit",
      year: "numeric",
    };
    return date.toLocaleDateString("en-US", options); // Format date
  }

  /// ----- of standard login ---------

  ofStandardLogin():void{
    this.router.navigate(['smartTag/off-standard-login'])
  }

  // check transfer 
  //  checkTransfer(terminal: number, rfid: string): Observable<any>  for this service
      //output
  //   [
  //     {
  //         "cStatusMsg": "OUTLINE"
  //     }
  // ]
  //or INLINE

  checkTransfer(): void {
    this.rfidData = this.rfidNumber;
    console.log("RFID Data in chechTransfer", this.rfidData);
   
    this.clockingService.checkTransfer(Number(this.terminalId), this.rfidData).subscribe(
      (data) => {
        console.log("checkTransfer" , this.rfidData);
        console.log("Transfer Status", data[0].cStatusMsg);
        //log terminal and rfid data
        console.log("Terminal", Number(this.terminalId));
        console.log("RFID", this.rfidData);
        

        console.log("Transfer Status", data[0].cStatusMsg);
        if(data[0].cStatusMsg == "OUTLINE"){
          
               //submitRFID
               this.submitRFID();
               console.log("OUTLINE");

        }
        if (data[0].cStatusMsg == "INLINE"){
        

    

           //open dialog box
           console.log("INLINE");
           this.openConfirmationDialog();
        }

      },
      (error) => {
        console.log("Error callback called");

        console.log("Error", error);
      }
    );
  }

  openConfirmationDialog(): void {
    const dialogRef = this.dialog.open(ClockingTransferDialogComponent, {
      width: "250px",
      data: {
        message: ` You’re clocked in at another Line. Proceeding will clock you out there. Continue?`,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) { // Check specifically for true
        // User clicked "Yes"
        this.submitRFID();
      } else {
        // User clicked "No" or closed the dialog without selecting an option
      
      }
    });
  }
  


}
