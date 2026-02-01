import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  Renderer2,
  ViewChild,
} from "@angular/core";
import { Router } from "@angular/router";
import { AuthenticationService } from "src/app/core/services/auth.service";
import { NotificationService } from "src/app/core/services/notification.service";
import { LoggedInfo, USER_ROLE } from "src/app/shared/smarttag-models";
import { OffStandardService } from "src/app/smart-tag-services/off-standard.service";

@Component({
  selector: "app-offstandard-login",
  templateUrl: "./offstandard-login.component.html",
  styleUrls: ["./offstandard-login.component.css"],
})
export class OffstandardLoginComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  constructor(
    private service: OffStandardService,
    private auth: AuthenticationService,
    private notification: NotificationService,
    private router: Router,
    private renderer: Renderer2
  ) {}

  ngOnInit(): void {
    this.service.assignToken();
    this.startTimeout();
    this.listenToAnyButtonClickOnPageAndResetTime();
  }

  keyInput: string = "";
  rfid: string = "";

  @ViewChild("rfidInput") rfidInput: ElementRef = Object();

  @HostListener("document:click", ["$event"])
  onClick(event: MouseEvent): void {
    this.focusOnRfidInput();
  }

  ngAfterViewInit() {
    this.focusOnRfidInput();
  }

  private timeoutId: any;
  timeLimit: number = 1000 * 30;

  setNewTimeout(callback: () => void, delay: number) {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }

    this.timeoutId = setTimeout(callback, delay);
  }

  startTimeout() {
    this.setNewTimeout(() => {
      this.router.navigate(["smartTag/clocking"]);
      this.notification.openWarningSnackBar("Session closed by the system");
    }, this.timeLimit);
  }

  private buttonClickListener: () => void;

  listenToAnyButtonClickOnPageAndResetTime() {
    this.buttonClickListener = this.renderer.listen(
      "document",
      "click",
      (event) => {
        this.startTimeout();
      }
    );
  }

  onSubmit(): void {
    this.login();
    this.rfid = "";
  }

  onChangeRFID(event: any) {
    this.rfid = event.target.value; // Update RFID number when it changes
    this.focusOnRfidInput(); // Focus on RFID input field after change
    this.keyInput = "";
  }

  onKeyPress() {
    this.rfid = "";
  }

  login(): void {
    let loginFrom = this.checkLoginWithEPFOrRFID();
    let facCode = this.auth.getCurrentUser()?.FactoryCode
      ? this.auth.getCurrentUser().FactoryCode
      : "SFL";

    if (loginFrom === "") {
      return;
    }

    let epf = this.keyInput;
    this.service
      .postOffStandardLogin({
        FactoryCd: facCode,
        EpfNO: epf,
        UserRFID: this.rfid,
        TerminalName: this.auth.getTerminalId(),
        LogFrom: loginFrom,
      })
      .subscribe({
        next: (value: LoggedInfo) => {
          this.notification.openSuccessSnackBar("Logged in successfully!");
          this.auth.setOffStandardUser(value);
          if (
            this.auth.getOffStandardUser().UserRole.toUpperCase() ===
            USER_ROLE.OFFSTAND
          ) {
            this.router.navigate(["/smartTag/off-standard-requests-options"]);
          } else if (
            this.auth.getOffStandardUser().UserRole.toUpperCase() ===
            USER_ROLE.WORKJOB
          ) {
            this.router.navigate(["/smartTag/off-standard-requests"]);
          }
        },
        error: (error) => {
          this.notification.openErrorSnackBar("Invalid Credentials");
        },
      });
  }

  focusOnRfidInput(): void {
    this.rfidInput.nativeElement.focus();
  }

  checkLoginWithEPFOrRFID(): string {
    if (this.keyInput === "" && this.rfid === "") {
      this.notification.openErrorSnackBar("Scan rfid card or EPF number");
      return "";
    } else if (this.keyInput !== "" && this.rfid === "") {
      return "e";
    } else if (this.keyInput === "" && this.rfid !== "") {
      return "r";
    }

    return "";
  }

  ngOnDestroy(): void {
    if (this.buttonClickListener) {
      this.buttonClickListener();
    }

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }
}
