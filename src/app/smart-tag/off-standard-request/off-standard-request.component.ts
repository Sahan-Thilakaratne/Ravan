import {
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  Renderer2,
} from "@angular/core";
import { Router } from "@angular/router";
import { AuthenticationService } from "src/app/core/services/auth.service";
import { NotificationService } from "src/app/core/services/notification.service";
import {
  LEADER_SHIP,
  OffStandRequests,
  TIME_OUT,
  UPDATE_STATUS,
} from "src/app/shared/smarttag-models";
import { OffStandardService } from "src/app/smart-tag-services/off-standard.service";

@Component({
  selector: "app-off-standard-request",
  templateUrl: "./off-standard-request.component.html",
  styleUrls: ["./off-standard-request.component.css"],
})
export class OffStandardRequestComponent implements OnInit, OnDestroy {
  constructor(
    private service: OffStandardService,
    private auth: AuthenticationService,
    private notification: NotificationService,
    private router: Router,
    private renderer: Renderer2
  ) {}

  ngOnInit(): void {
    this.service.assignToken();
    this.getRequests();
    this.startTimeout();
    this.listenToAnyButtonClickOnPageAndResetTime();

    this.isLeader =
      this.auth.getOffStandardUser().JobLeader.toUpperCase() ===
      LEADER_SHIP.LEADER
        ? true
        : false;
  }

  // request retreived from the backend
  items: OffStandRequests[] = [];
  isScrolled = false;
  isLeader: boolean = false;

  isLoaded:boolean = false;

  startLoading(){
    this.isLoaded = true;
  }

  stopLoading(){
    this.isLoaded = false;
  }

  // timer for the logout if user not logged out the screen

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

  @HostListener("window:scroll", [])
  onWindowScroll() {
    const offset =
      window.pageYOffset ||
      document.documentElement.scrollTop ||
      document.body.scrollTop ||
      0;
    this.isScrolled = offset > 0;
  }

  // gettingrequests
  getRequests(): void {
    this.startLoading()
    this.service
      .pendingOffStandards(
        this.auth.getOffStandardUser().nUserID,
        this.auth.getCurrentUser().FactoryCode,
        this.auth.getOffStandardUser().UserRole
      )
      .subscribe({
        next: (value: any) => {
          this.stopLoading()
          this.items = value;
          
        },
        error: (error) => {
          this.stopLoading()
        },
      });
  }

  logout() {
    this.router.navigate(["smartTag/clocking"]);
  }

  navigateToTransferPage() {
    this.router.navigate(["smartTag/pending-requests-leader"]);
  }

  confirmProcess(item: OffStandRequests) {
    item.confimationStatus = !item.confimationStatus;

    // start button description change logic
    if (!item.JobStart && item.confimationStatus) {
      item.startButtonDesc = "Cancel";
    } else if (!item.JobStart && !item.confimationStatus) {
      item.startButtonDesc = "Start";
    }

    // stop button description change logic
    if (item.JobStart && item.confimationStatus) {
      item.stopButtonDesc = "Cancel";
    } else if (item.JobStart && !item.confimationStatus) {
      item.stopButtonDesc = "Stop";
    }
  }

  // toggle the status of the selected item
  toggleItemStatus(item: OffStandRequests): void {
    if (item.confimationStatus) {
      if (!item.JobStart) {
        this.updateRequest(UPDATE_STATUS.START, item.TransID);
      } else {
        this.updateRequest(UPDATE_STATUS.END, item.TransID);
      }
    }

    item.confimationStatus = !item.confimationStatus;
  }

  // sending the relevant api to update
  updateRequest(status: string, jobId: number): void {
    this.startLoading();
    this.service
      .updateOffStandards(this.auth.getOffStandardUser().nUserID, jobId, status)
      .subscribe({
        next: (value: any) => {
          this.stopLoading();
          this.getRequests();

          if (status === "s") {
            this.notification.openSuccessSnackBar("Job Started!");
          } else {
            this.notification.openSuccessSnackBar("Job Stopped!");
          }
        },
        error: (error) => {
          this.stopLoading();
          this.notification.openErrorSnackBar(error);
        },
      });
  }

  ngOnDestroy(): void {
    if (this.auth.getOffStandardUser().isUserLoggedIn) {
    } else {
      this.auth.clearOffStandardUser();
    }

    if (this.buttonClickListener) {
      this.buttonClickListener();
    }

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }
}
