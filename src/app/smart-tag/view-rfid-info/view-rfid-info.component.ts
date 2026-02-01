import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  Input,
  OnInit,
  ViewChild,
} from "@angular/core";
import { NotificationService } from "src/app/core/services/notification.service";
import { FoundRFIDBundle } from "src/app/shared/smarttag-models";
import { BundleGenerationService } from "src/app/smart-tag-services/bundle-generation.service";

@Component({
  selector: "app-view-rfid-info",
  templateUrl: "./view-rfid-info.component.html",
  styleUrls: ["./view-rfid-info.component.css"],
})
export class ViewRFIDInfoComponent implements OnInit, AfterViewInit {
  constructor(
    private api: BundleGenerationService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {

    this.api.assignToken();
  }

  rfidNumber: string = "";
  styleNo: string = "";
  factory: string = "";
  cutNo: string = "";
  cutYear: string = "";
  layNo: string = "";
  bundleNumber: number = 0;
  qty: number = 0;

  @ViewChild("rfidInput") rfidInput: ElementRef = Object();

  highlightText() {
    const input = this.rfidInput.nativeElement;
    input.focus();
    input.setSelectionRange(0, input.value.length);
  }

  @HostListener("document:click", ["$event"])
  onClick(event: MouseEvent): void {
    this.rfidInput.nativeElement.focus();
    // Focus on RFID input field when document is clicked
  }

  ngAfterViewInit() {
    // Automatically focus on the input field when the dialog opens
    this.rfidInput.nativeElement.focus();
    //this.clsbtn._disabled = true;
  }

  foundRFIDBundle: FoundRFIDBundle[] = [];

  async getRFIDBundle(rfid: string): Promise<FoundRFIDBundle[]> {
    return new Promise((resolve, reject) => {
      let result: FoundRFIDBundle[];

      this.api.validateRFIDNumber(rfid,'YES').subscribe({
        next: (value: FoundRFIDBundle[]) => {
          result = value;

          if (result.length > 0) {
            resolve(result);
          } else {
            reject(Error("Couldnt find any RFID number"));
          }
        },
        error: (error) => {
          result = [];
          reject(new Error("RFID card is already assigned"));
        },
      });
    });
  }

  clearRFID() {
    this.rfidNumber = "";
    this.rfidInput.nativeElement.focus();
  }

  onChangeRFID(event: Event) {
    this.rfidNumber = (event.target as HTMLInputElement).value;
  }

  submitRFID() {
    this.getRFIDBundle(this.rfidNumber)
      .then((result) => {
        this.foundRFIDBundle = result;
        this.bundleNumber = this.foundRFIDBundle[0].nBgbundle_nbr;
        this.cutNo = this.foundRFIDBundle[0].cCutNo;
        this.cutYear = this.foundRFIDBundle[0].cYear;
        this.styleNo = this.foundRFIDBundle[0].cStyleNumber;
        this.qty = this.foundRFIDBundle[0].nBTQty;
        this.factory = this.foundRFIDBundle[0].cCutFty;
        this.layNo = this.foundRFIDBundle[0].cLayNo;

        this.notification.openSuccessSnackBar("RFID card info available");
      })
      .catch((error) => {
        this.bundleNumber = 0;
        this.cutNo = "";
        this.cutYear = "";
        this.styleNo = "";
        this.qty = 0;
        this.factory = "";
        this.layNo = "";
        this.notification.openErrorSnackBar("RFID card info unavailable");
      });

    this.highlightText();
  }
}
