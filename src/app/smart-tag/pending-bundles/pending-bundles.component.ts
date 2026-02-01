import {
  Component,
  OnInit,
  Input,
  ViewChild,
  ElementRef,
  Renderer2,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { BundleGenerationService } from "src/app/smart-tag-services/bundle-generation.service";
import { NotificationService } from "src/app/core/services/notification.service";
import { Bundle, PendingBundle } from "src/app/shared/smarttag-models";
import { AuthenticationService } from "src/app/core/services/auth.service";

@Component({
  selector: "app-pending-bundles",
  templateUrl: "./pending-bundles.component.html",
  styleUrls: ["./pending-bundles.component.css"],
})
export class PendingBundlesComponent implements OnInit {
  selectButtonTxt = "Select All";

  @ViewChild("inputContainer") inputContainer: ElementRef = Object();

  bundles: PendingBundle[] = [];
  dataSource: any;
  displayedColumns: string[] = [
    "Select",
    "Bundle Number",
    "Cut Number",
    "Lot Number",
    "Style Number",
    "Tracking Number",
    "Lay Number",
    "Cut Year",
    "Cut Date",
    "Cut Factory",
  ];
  selectedBundels: any[] = [];

  allSelected: boolean = false;

  filterValues:any  = {
    NoOfBundles:'',
    cCutNo:'',
    cLayNo:'',
    cCutFty:'',
    dCutdate:'',
    cStyleNumber:'',
    CutLot:'',
    cTrackingNumber:'',
    cYear:''

  }


  constructor(
    private api: BundleGenerationService,
    private notification: NotificationService,
    private renderer: Renderer2,
    private auth: AuthenticationService
  ) {}

  // starting function
  ngOnInit(): void {
    this.api.assignToken();
    this.getPendingBundles();
  }

  isLoaded:boolean = false;

  startLoading(){
    this.isLoaded = true;
  }

  stopLoading(){
    this.isLoaded = false;
  }

  clearInputs() {
    const inputs = this.inputContainer.nativeElement.querySelectorAll("input");
    inputs.forEach((input: HTMLInputElement) => {
      this.renderer.setProperty(input, "value", "");
    });
  }

  // gets pending bundles
  async getPendingBundles() {
    this.startLoading()
    this.api.getPendingBundles().subscribe((result) => {
      this.bundles = result;
      this.dataSource = new MatTableDataSource(this.bundles);
      this.dataSource.filterPredicate = this.createFilter();
      console.log(result)
      this.stopLoading()
    },
  ()=>{
    this.stopLoading()
  });
  }

  buttonToggle() {
    if (this.allSelected) {
      this.selectButtonTxt = "De-Select All";
    } else {
      this.selectButtonTxt = "Select All";
    }
  }

  // update the selected bundles that are checked
  updateSelectedBundles() {
    this.selectedBundels = [];

    for (let i = 0; i < this.bundles.length; i++) {
      let currentElement: PendingBundle = this.bundles[i];

      if (this.bundles[i].isChecked) {
        let tempObj = {
          CutYear: "",
          CutFty: "",
          CutNumber: "",
          LayNumber: "",
          UserName: "",
        };
        tempObj.CutYear = currentElement.cYear;
        tempObj.CutFty = currentElement.cCutFty;
        tempObj.CutNumber = currentElement.cCutNo;
        tempObj.LayNumber = currentElement.cLayNo;
        tempObj.UserName = this.auth.getCurrentUser()?.fullName;

        this.selectedBundels.push(tempObj);
      }
    }
  }

  // post bundles
  async postBundles() {
    if (this.selectedBundels.length > 0) {
      this.api.postBundlesNumbers(this.selectedBundels).subscribe((result) => {
        // refreshes the grid after the post request
        this.getPendingBundles();
        this.clearInputs();
      });
    } else {
      this.notification.openSnackBar("No Selected Bundles to generate");
    }
  }

  // change the status of the currently selected checkbox
  updateCheckedStatus(event: any, element: PendingBundle) {
    element.isChecked = !element.isChecked;
    this.updateSelectedBundles();
  }

  onRowClick(row: Bundle) {
    return;
  }

  createFilter():(data:PendingBundle,filter:string)=>boolean{
  
      return (data: PendingBundle, filter: string): boolean => {
  
        let searchTerms = JSON.parse(filter);
  
          const NoOfBundles = data.NoOfBundles
          .toString()
          .toLowerCase()
          .includes(searchTerms.NoOfBundles.toLowerCase())
  
          const cutNumber = data.cCutNo
          .toString()
          .toLowerCase()
          .includes(searchTerms.cCutNo.toLowerCase())
  
          const layNumber = data.cLayNo
          .toString()
          .toLowerCase()
          .includes(searchTerms.cLayNo.toLowerCase())
  
          const cYear = data.cYear
          .toString()
          .toLowerCase()
          .includes(searchTerms.cYear.toLowerCase())
  
          const cutDate = data.dCutdate
          .toString()
          .toLowerCase()
          .includes(searchTerms.dCutdate.toLowerCase())
  
          const cutFty = data.cCutFty
          .toString()
          .toLowerCase()
          .includes(searchTerms.cCutFty.toLowerCase())
  
          const style = data.cStyleNumber
          .toString()
          .toLowerCase()
          .includes(searchTerms.cStyleNumber.toLowerCase())

          const cTrackingNumber = data.cTrackingNumber
          .toString()
          .toLowerCase()
          .includes(searchTerms.cTrackingNumber.toLowerCase())

          const CutLot = data.CutLot
          .toString()
          .toLowerCase()
          .includes(searchTerms.CutLot.toLowerCase())
  
          return NoOfBundles && style && cutNumber && layNumber && cutDate && cutFty && cYear && cTrackingNumber;
      }
      
    }
  
  
    applyFilter() {
  
      this.dataSource.filter = JSON.stringify({...this.filterValues});
      
    }


  // toggles the checkbox
  selectAll(event: Event) {
    let tickedCount: number = 0;

    for (let i = 0; i < this.bundles.length; i++) {
      if (this.bundles[i].isChecked) {
        tickedCount++;
      }
    }

    // if no ticked checked box found
    if (tickedCount == 0) {
      this.allSelected = true;
      this.buttonToggle();
      for (let i = 0; i < this.bundles.length; i++) {
        this.bundles[i].isChecked = true;
      }
    }

    // if at least one ticked checked box found
    if (tickedCount > 0) {
      this.allSelected = true;
      this.buttonToggle();
      for (let i = 0; i < this.bundles.length; i++) {
        this.bundles[i].isChecked = true;
      }
    }

    // if all checkbox are ticked
    if (tickedCount === this.bundles.length) {
      this.allSelected = false;
      this.buttonToggle();
      for (let i = 0; i < this.bundles.length; i++) {
        this.bundles[i].isChecked = false;
      }
    }

    this.updateSelectedBundles();
  }
}
