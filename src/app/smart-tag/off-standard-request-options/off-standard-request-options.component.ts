import { Component, OnDestroy, OnInit, Renderer2 } from "@angular/core";
import { Router } from "@angular/router";
import { AuthenticationService } from "src/app/core/services/auth.service";
import { NotificationService } from "src/app/core/services/notification.service";
import {
  OffStandRequestsOption,
  SMSInfo,
  LEADER_SHIP,
  USER_ROLE,
  SMSBODY,
  TIME_OUT,
  ROUTE_ACTION,
} from "src/app/shared/smarttag-models";
import { OffStandardService } from "src/app/smart-tag-services/off-standard.service";
import { environment } from "src/environments/environment.prod";

@Component({
  selector: "app-off-standard-request-options",
  templateUrl: "./off-standard-request-options.component.html",
  styleUrls: ["./off-standard-request-options.component.css"],
})
export class OffStandardRequestOptionsComponent implements OnInit, OnDestroy {
  constructor(
    private auth: AuthenticationService,
    private service: OffStandardService,
    private router: Router,
    private notification: NotificationService,
    private renderer: Renderer2
  ) {}

  selectedItem: OffStandRequestsOption = {
    nOffStandardID: 0,
    cOffStandardDescription: "",
    bSMSEnable: false,
    nOffstandardOrder: 0,
    cOffStandardSinhala: "",
    cOffStandardTamil: "",
  };

  pendingCount: number = 0;

  ngOnInit(): void {
    this.service.assignToken();
    this.checkForPendingJobs()
      .then(() => {
        if (
          this.pendingCount > 0 &&
          (this.auth.getCurrentRouteAction() === ROUTE_ACTION.NO_ACTION ||
            this.auth.getCurrentRouteAction() === ROUTE_ACTION.GO_TO_PENDING)
        ) {
          this.auth.setRouteAction(ROUTE_ACTION.GO_TO_PENDING);
          this.router.navigate(["smartTag/pending-requests-user"]);
        } else {
          this.getOffStandardRequestOptions();
          this.startTimeout();
          this.listenToAnyButtonClickOnPageAndResetTime();
        }
      })
      .catch(() => {
        this.getOffStandardRequestOptions();
        this.startTimeout();
        this.listenToAnyButtonClickOnPageAndResetTime();
      });
  }

  isLoaded:boolean = false;

  startLoading(){
    this.isLoaded = true;
  }

  stopLoading(){
    this.isLoaded = false;
  }

  buttonItems: OffStandRequestsOption[] = [];
  cancelButtonDescription: string = "Back to login";
  isItemSelected: boolean = false;
  leaderUser: boolean = false;

  // get users pending jobs
  checkForPendingJobs(): Promise<void> {
    this.startLoading()
    return new Promise((resolve, reject) => {
      this.service
        .getUsersPendingOffStandards(this.auth.getOffStandardUser().nUserID)
        .subscribe({
          next: (value) => {
            this.pendingCount = value?.length;
            this.stopLoading()
            resolve();
          },
          error: (error) => {
            this.notification.openErrorSnackBar(error);
            reject();
            this.stopLoading()
          },
        });
    });
  }

  getOffStandardRequestOptions() {
    let userID: number = this.auth.getOffStandardUser().nUserID;
    this.leaderUser =
      this.auth.getOffStandardUser().JobLeader.toUpperCase() ===
      LEADER_SHIP.LEADER
        ? true
        : false;

    if (userID !== -1) {
      this.service.displayOffStandardRequestOptions(userID).subscribe({
        next: (value: any) => {
          this.buttonItems = value;
        },
        error: (error) => {
          this.notification.openErrorSnackBar("Unable to Validate User");
        },
      });
    }
  }

  // timer to logout the user

  private timeoutId: any;
  timeLimit: number = TIME_OUT; // miliseconds to minutes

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

  clickedRequestOption(option: OffStandRequestsOption) {
    this.selectedItem = option;
    this.cancelButtonDescription = "cancel";
    this.isItemSelected = true;
  }

  navigateToPendingPage() {
    // this.router.navigate(["smartTag/pending-requests-leader"]);
    this.auth.setRouteAction(ROUTE_ACTION.GO_TO_PENDING);
    this.router.navigate(["smartTag/pending-requests-user"]);
  }

  smsBodies: SMSBODY[] = [];

  sendMessage(smsArray: SMSInfo[]) {
    for (let i = 0; i < smsArray.length; i++) {

      if (smsArray[i].cMobileNo !== "NO SMS") {
        if (smsArray[i].cMobileNo.length !== 10) {
          return;
        }

        let smsBody: SMSBODY = {
          campaignName: environment.CAMPAIGN_NAME,
          clientRef: environment.MASK,
          mask: environment.MASK,
          text: `Job : ${
            this.selectedItem.cOffStandardDescription
          }\nRequested User : ${
            this.auth.getOffStandardUser().cFirstName +
            " " +
            this.auth.getOffStandardUser().cLastName
          }\nLine Number : ${this.auth.getCurrentUser().section}`,
          number: "94" + smsArray[i].cMobileNo.slice(1),
        };

        this.smsBodies.push(smsBody);
      }
    }

    if (this.smsBodies.length == 0) {
      return;
    }

    this.service.sendMessage(this.smsBodies).subscribe({
      next: () => {
      },
      error: (value) => {
        this.notification.openErrorSnackBar(
          `sms delivering unsuccessfull! ${value}`
        );
      },
    });
  }

  proceed() {
    this.startLoading()
    if (
      this.selectedItem.cOffStandardDescription === "" ||
      this.selectedItem.cOffStandardDescription === "Reserve"
    ) {
      this.notification.openErrorSnackBar(
        "PLease Select an Off-Standard option"
      );
      this.stopLoading();
      return;
    }

    this.service
      .addNewOffStandard(
        this.selectedItem.nOffStandardID,
        this.auth.getCurrentUser().FactoryCode,
        this.auth.getOffStandardUser().nUserID,
        this.auth.getTerminalId()
      )
      .subscribe({
        next: (value: any) => {
          let smsArray: SMSInfo[] = value;
          this.notification.openSuccessSnackBar(
            "Off-Standard added successfully!"
          );
          this.sendMessage(smsArray);
          this.stopLoading()
          this.auth.clearOffStandardUser();
          this.router.navigate(["smartTag/clocking"]);
        },
        error: (error) => {
          this.notification.openErrorSnackBar(error);
          this.stopLoading()
        },
      });
  }

  cancel() {
    if (this.selectedItem.cOffStandardDescription !== "") {
      this.selectedItem = {
        nOffStandardID: 0,
        cOffStandardDescription: "",
        bSMSEnable: false,
        nOffstandardOrder: 0,
        cOffStandardSinhala: "",
        cOffStandardTamil: "",
      };
      this.notification.openErrorSnackBar("Off Standard Cancelled!");
      this.cancelButtonDescription = "Back to login";
      this.isItemSelected = false;
      return;
    }

    this.auth.clearOffStandardUser();
    this.router.navigate(["smartTag/off-standard-login"]);
  }

  ngOnDestroy(): void {
    //this.auth.clearOffStandardUser();

    if (this.buttonClickListener) {
      this.buttonClickListener();
    }

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }
}
