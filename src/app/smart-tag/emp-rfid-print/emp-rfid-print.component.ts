import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { EmpRfidAssignmentService } from "src/app/smart-tag-services/emp-rfid-assignment.service";
import { Observable } from "rxjs";
import { map, startWith } from "rxjs/operators";
import { NotificationService } from "src/app/core/services/notification.service";

@Component({
  selector: "app-emp-rfid-print",
  templateUrl: "./emp-rfid-print.component.html",
  styleUrls: ["./emp-rfid-print.component.css"],
})
export class EmpRfidPrintComponent implements OnInit {
  rfidPrintForm: FormGroup;
  employees: any[] = [];
  filteredEfpNumbers: Observable<any[]>;
  selectedEpfNumber: string | null = null; // Add this line
  errorMessage: string = ""; // Add this line

  //variables for store the data
  efpNumberForPrint: string = "";
  nameForPrint: string = "";
  lineForPrint: string = "";
  rfidTagForPrint: string = "";
  roleForPrint: string = "";

  constructor(
    private notification: NotificationService,

    private empRfidAssignmentService: EmpRfidAssignmentService,
    private fb: FormBuilder
  ) {
    this.rfidPrintForm = this.fb.group({
      efpNumber: [""],
      name: [""],
      line: [""],
      rfidTag: [""],
      role: [""],
    });
  }

  ngOnInit(): void {
    this.empRfidAssignmentService.token =
      this.empRfidAssignmentService.assignToken();
    this.loadEmployees();

    // Subscribe to value changes of efpNumber to clear the form if input is empty
    this.rfidPrintForm.get("efpNumber")!.valueChanges.subscribe((value) => {
      if (!value) {
        this.rfidPrintForm.patchValue({
          name: "",
          line: "",
          rfidTag: "",
          role: "",
        });
      }
    });
  }

  loadEmployees(): void {
    this.empRfidAssignmentService.getPrintEmployee().subscribe(
      (response) => {
        this.employees = response;

        // Initialize the autocomplete filter logic when the form loads
        this.initializeFilter();
      },
      (error) => {
        console.log(error);
      }
    );
  }

  // New method to initialize the autocomplete filter logic
  initializeFilter(): void {
    this.filteredEfpNumbers = this.rfidPrintForm.get("efpNumber")!.valueChanges.pipe(
      startWith(""),
      map((value) => this._filter(value))
    );
  }

  private _filter(value: string): any[] {
    const filterValue = value.toLowerCase();
    return this.employees.filter((employee) =>
      employee.nEpf.toString().includes(filterValue)
    );
  }

  onOptionSelected(event: any): void {
    const selectedEpf = event.option.value;
    const selectedEmployee = this.employees.find(
      (emp) => emp.nEpf === selectedEpf
    );
    if (selectedEmployee) {
      this.rfidPrintForm.patchValue({
        name: selectedEmployee.cName.trim(),
        line: selectedEmployee.Line,
        rfidTag: selectedEmployee.Rfid,
        role: selectedEmployee.Role,
      });

      // Store the data
      this.efpNumberForPrint = selectedEmployee.nEpf ?? "";
      this.nameForPrint = selectedEmployee.cName ?? "";
      this.lineForPrint = selectedEmployee.Line ?? "";
      this.rfidTagForPrint = selectedEmployee.Rfid ?? "";
      this.roleForPrint = selectedEmployee.Role ?? "";

      // Set the selected EPF number
      this.selectedEpfNumber = selectedEpf;

      // Clear any previous error message
      this.errorMessage = "";

      // Refresh the dropdown after selection
      this.initializeFilter(); // <--- Added this line to refresh the dropdown after selection
    }
  }
  onNoClick(): void {
    this.rfidPrintForm.reset();
  }

  onPrint(): void {
    console.log("Print button clicked");
    // Add your print logic here
  }

  printNew = (label: any) => {
    const paragraphToPrint =
      document.getElementById("paragraph-to-print")?.innerText;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Print</title>
            <style>
             
              body { font-family: Arial, sans-serif; }
              p { font-size: 12pt; }
            </style>
          </head>
          <body>
            <p>${label}</p>
           
          </body>
          <script>
              // Automatically print the page
                window.print();
                window.close();              
 
            </script>
        </html>
      `);
    } else {
      console.error("Failed to open print window");
    }
  };

  generatePrintDetailsCode() {
    //log all the data
    console.log("-----------efpNumberForPrint", this.efpNumberForPrint);
    console.log("---------nameForPrint", this.nameForPrint);
    console.log("-------------lineForPrint", this.lineForPrint);
    console.log("----------rfidTagForPrint", this.rfidTagForPrint);
    console.log("---------------roleForPrint", this.roleForPrint);

    let zpl = `^XA^JZY^KL1^SZ2^PR4^MMT^XZ
^XA^PON^CF0,22^LH190,60  ; Shifted LH (Label Home) to the left by 50 units
 
^FO50,0^FDEPF ^FS
^FO100,0^FD : ${this.efpNumberForPrint} ^FS

 
^FO50,30^FDName ^FS
^FO100,30^FD : ${this.nameForPrint} ^FS

 
^FO50,60^FDLine ^FS
^FO100,60^FD : ${this.lineForPrint}^FS

 
^FO50,90^FDRFID^FS
^FO100,90^FD : ${this.rfidTagForPrint}^FS
 
^FO50,120^FDDesignation^FS
^FO150,120^FD : ${this.roleForPrint}^FS

 
^PQ1^XZ
`;

    this.printNew(zpl);
  }

  clearEpfNumber() {
    this.rfidPrintForm.get('efpNumber')?.setValue('');
  }

  onAutocompleteClosed(): void {
    const enteredEpfNumber = this.rfidPrintForm.get('efpNumber')?.value;
  
    // If no EPF number is entered, do nothing
    if (!enteredEpfNumber) {
      return;
    }
  
    const isValidEpfNumber = this.employees.some(emp => emp.nEpf === enteredEpfNumber);
  
    if (!isValidEpfNumber) {
      this.errorMessage = "Please select a correct EPF number from the dropdown.";
      // Notification
      this.notification.openSnackBar("Please select a correct EPF number from the dropdown.");
  
      this.rfidPrintForm.patchValue({
        name: "",
        line: "",
        rfidTag: "",
        role: "",
      });
    } else {
      this.errorMessage = "";
    }
  }
  
}
