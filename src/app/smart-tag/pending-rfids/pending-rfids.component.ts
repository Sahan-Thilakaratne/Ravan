import {
  Component,
  ElementRef,
  Input,
  OnInit,
  Renderer2,
  ViewChild,
} from "@angular/core";
import { BundleGenerationService } from "src/app/smart-tag-services/bundle-generation.service";
import { MatTableDataSource } from "@angular/material/table";
import { BreakpointObserver } from "@angular/cdk/layout";
import { NotificationService } from "src/app/core/services/notification.service";
import { MatDialog } from "@angular/material/dialog";
import { AssignRfidComponent } from "../assign-rfid/assign-rfid.component";
import {
  PendingRFID,
  SelectedCutLayerToCreateRfid,
} from "src/app/shared/smarttag-models";

@Component({
  selector: "app-pending-rfids",
  templateUrl: "./pending-rfids.component.html",
  styleUrls: [
    "./pending-rfids.component.css",
    "../pending-bundles/pending-bundles.component.css",
  ],
})
export class PendingRfidsComponent implements OnInit {
  @ViewChild("inputContainer") inputContainer: ElementRef = Object();

  pendingRFIDs: PendingRFID[] = [];
  displayedColumns: string[] = [
    "Bundle Number",
    "Cut Number",
    "Lay Number",
    "Cut Year",
    "Color",
    "Cut Date",
    "Cut Fty",
    "Style",
    "Size",
    "Quantity",
  ];

  filterValues:any  = {
    nBgbundle_nbr:'',
    cCutNo:'',
    cLayNo:'',
    CutYear:'',
    cBColor:'',
    CutFactory:'',
    CutDate:'',
    cStyleNumber:'',
    cBSize:'',
    nBQty:''
  }

  dataSource: any;
  selectedPendingRFID: PendingRFID;
  returnedCutLayers: SelectedCutLayerToCreateRfid[] = [];
  selectedRowIndex: string = "";
  toggleStatus: boolean = false;
  searchedBundleNumber: string = "0";

  bundleCount: number = 0;

  constructor(
    private api: BundleGenerationService,
    private notification: NotificationService,
    public dialog: MatDialog,
    private breakpointObserver: BreakpointObserver,
    private renderer: Renderer2
  ) {
    this.selectedPendingRFID = Object();
  }

  ngOnInit(): void {
    this.api.assignToken();
    this.getPendingBundles();

    
  }

  isLoaded: boolean = false;

  startLoading() {
    if (!this.toggleStatus) {
      this.isLoaded = true;
    }
  }

  stopLoading() {
    if (!this.toggleStatus) {
      this.isLoaded = false;
    }
  }

  onToggleChange(event: any) {
    this.toggleStatus = event.checked;

    if (!this.toggleStatus) {
      this.searchedBundleNumber = "0";
      this.clearSelectedBundles();
      this.clearInputs();
    } else {
      this.searchedBundleNumber = "";
      this.clearSelectedBundles();
      this.clearInputs();
    }

    this.getPendingBundles();
  }

  // clear the selected bundles
  clearSelectedBundles() {
    this.selectedPendingRFID = Object();
    this.returnedCutLayers = [];
    this.selectedRowIndex = "-1";
  }

  openDialogBox(): void {
    let dialogRef;

    if (this.breakpointObserver.isMatched("(max-width: 600px)")) {
      // Adjust width based on screen size

      if (this.returnedCutLayers.length === 0) {
        this.notification.openSnackBar("No Selected Cut Layer to Assign RFID");
        return;
      }

      dialogRef = this.dialog.open(AssignRfidComponent, {
        width: "90%",
        disableClose: true,
        data: this.returnedCutLayers,
        autoFocus: false,
      }); // For smaller screens
    } else {
      if (this.returnedCutLayers.length === 0) {
        this.notification.openSnackBar("No Selected Cut Layer to Assign RFID");
        return;
      }

      dialogRef = this.dialog.open(AssignRfidComponent, {
        width: "70%",
        disableClose: true,
        data: this.returnedCutLayers,
        autoFocus: false,
      }); // For larger screens
    }

    dialogRef.afterClosed().subscribe((result) => {
      this.getPendingBundles();
      this.clearInputs();
    });
  }

  // assigns the selected pending RFID
  selectRFIDOnCLick(row: PendingRFID) {
    this.selectedPendingRFID = row;
    this.getSelectedCutLayerToCreateRFID();
    this.selectedRowIndex = row.nBgbundle_nbr;
  }

  clearInputs() {
    const inputs = this.inputContainer.nativeElement.querySelectorAll("input");
    inputs.forEach((input: HTMLInputElement) => {
      if ("filter-bundle-id" === input.id) {
      } else {
        this.renderer.setProperty(input, "value", "");
      }
    });
  }

  async getSelectedCutLayerToCreateRFID() {
    this.api
      .getSelectedCutLayer(this.selectedPendingRFID, this.toggleStatus)
      .subscribe((result) => {
        this.returnedCutLayers = result;
      });
  }

  // gets pending bundles
  async getPendingBundles() {
    if (
      this.toggleStatus &&
      (this.searchedBundleNumber === "" ||
        "0" === parseInt(this.searchedBundleNumber).toString())
    ) {
      this.api.getpendingRFIDs("1").subscribe(
        (result) => {
          this.pendingRFIDs = result;
          this.dataSource = new MatTableDataSource(this.pendingRFIDs);
          this.dataSource.filterPredicate = this.createFilter();
          this.bundleCount = this.pendingRFIDs.length;
        },
        () => {}
      );
    } else {
      this.startLoading();
      this.api.getpendingRFIDs(this.searchedBundleNumber.toString()).subscribe(
        (result) => {
          this.pendingRFIDs = result;
          this.dataSource = new MatTableDataSource(this.pendingRFIDs);
          this.dataSource.filterPredicate = this.createFilter();
          this.bundleCount = this.pendingRFIDs.length;
          this.stopLoading();
        },
        () => {
          this.stopLoading();
        }
      );
    }
  }

  createFilter():(data:PendingRFID,filter:string)=>boolean{

    return (data: PendingRFID, filter: string): boolean => {

      let searchTerms = JSON.parse(filter);

        const nBgbundle_nbr = data.nBgbundle_nbr
        .toString()
        .toLowerCase()
        .includes(searchTerms.nBgbundle_nbr.toLowerCase())

        const cutNumber = data.cCutNo
        .toString()
        .toLowerCase()
        .includes(searchTerms.cCutNo.toLowerCase())

        const layNumber = data.cLayNo
        .toString()
        .toLowerCase()
        .includes(searchTerms.cLayNo.toLowerCase())

        const cutYear = data.CutYear
        .toString()
        .toLowerCase()
        .includes(searchTerms.CutYear.toLowerCase())

        const color = data.cBColor
        .toString()
        .toLowerCase()
        .includes(searchTerms.cBColor.toLowerCase())

        const cutDate = data.CutDate
        .toString()
        .toLowerCase()
        .includes(searchTerms.CutDate.toLowerCase())

        const cutFty = data.CutFactory
        .toString()
        .toLowerCase()
        .includes(searchTerms.CutFactory.toLowerCase())

        const size = data.cBSize
        .toString()
        .toLowerCase()
        .includes(searchTerms.cBSize.toLowerCase())

        const qty = data.nBQty
        .toString()
        .toLowerCase()
        .includes(searchTerms.nBQty.toLowerCase())

        const style = data.cStyleNumber
        .toString()
        .toLowerCase()
        .includes(searchTerms.cStyleNumber.toLowerCase())
        


        return style && nBgbundle_nbr && cutNumber && layNumber && cutYear && color && cutDate && cutFty && size && qty;
    }
    
  }


  applyFilter() {

    this.dataSource.filter = JSON.stringify({...this.filterValues});
    
  }

  // global find
  applyFind(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;

    this.dataSource.filterPredicate = (data: PendingRFID, filter: string) => {
      const dataStr = Object.values(data).join(" ");
      return dataStr.includes(filter);
    };

    this.dataSource.filter = filterValue;
  }

}
