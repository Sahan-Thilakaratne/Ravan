import { Component, OnInit, Renderer2, OnDestroy } from "@angular/core";
import { Router } from "@angular/router";
import { AuthenticationService } from "src/app/core/services/auth.service";
import { NotificationService } from "src/app/core/services/notification.service";
import {
  LEADER_SHIP,
  LeaderOffStandRequests,
  TIME_OUT,
  USER_ROLE,
  USER_TYPE,
  UserDropdownValues,
} from "src/app/shared/smarttag-models";
import { OffStandardService } from "src/app/smart-tag-services/off-standard.service";
import { Observable, of } from "rxjs";
import { rejects } from "assert";
import { resolve } from "dns";

@Component({
  selector: "app-off-standard-leader",
  templateUrl: "./off-standard-leader.component.html",
  styleUrls: ["./off-standard-leader.component.css"],
})
export class OffStandardLeaderComponent implements OnInit, OnDestroy {
  constructor(
    private service: OffStandardService,
    private auth: AuthenticationService,
    private notification: NotificationService,
    private router: Router,
    private renderer: Renderer2
  ) {}

  ngOnInit(): void {
    this.service.assignToken();
    this.filterItemsBasedOnUserRoles();
    this.selectedItemForTransfer = this.resetSelectedItem();

    if (
      this.auth.getOffStandardUser().JobLeader.toUpperCase() !==
      LEADER_SHIP.LEADER
    ) {
      this.logout();
    }
    this.startTimeout();
    this.listenToAnyButtonClickOnPageAndResetTime();
  }

  items: LeaderOffStandRequests[] = [];
  isScrolled = false;
  selectedItemForTransfer: LeaderOffStandRequests;
  PersonList: Observable<UserDropdownValues[]> | undefined;
  selectedPerson: UserDropdownValues = {
    JobCat: "",
    JobuserID: -1,
    cFirstName: "",
    cLastName: "",
    Role: "",
    EPF_No: -1,
  };

  navigationButtons: any[] = [
    { btn_value: USER_TYPE.ELECTRICIAN, btn_desc: "ELECTRICAL" },
    { btn_value: USER_TYPE.MECHANIC, btn_desc: "MECHANICAL" },
  ];

  selectedUserType: string = USER_TYPE.MECHANIC;

  selectItems: LeaderOffStandRequests[] = [];
  filteredItems: LeaderOffStandRequests[] = [];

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

  filterItemsBasedOnUserRoles() {
    this.getRequests()
      .then(() => {
        this.filteredItems = this.items.filter(
          (item) =>
            item.cOffstandardGroup?.trim().toUpperCase() ===
            this.selectedUserType.substring(0, 2)
        );

       
        this.populateDropDown(this.selectedUserType);
      })
      .catch(() => {});
  }

  // gettingrequests
  getRequests(): Promise<void> {
    this.startLoading();
    return new Promise((resolve, reject) => {
      this.service
        .getPendingLeaderOffStandard(
          this.auth.getOffStandardUser().nUserID,
          this.auth.getCurrentUser().FactoryCode
        )
        .subscribe({
          next: (value: any) => {
            this.stopLoading()
            this.items = value;
            resolve();
          },
          error: (error) => {
            this.stopLoading()
            reject();
          },
        });
    });
  }

  onUserSelected(event: any) {
    this.selectedPerson = event.value;
  }

  populateDropDown(input: string) {
    this.service
      .getAvailableUsersForTransfer(
        this.auth.getOffStandardUser().nUserID,
        this.auth.getCurrentUser().FactoryCode
      )
      .subscribe({
        next: (value) => {
          this.PersonList = of(
            value?.filter(
              (s: UserDropdownValues) => s.Role.trim().toUpperCase() === input
            )
          );
        },
        error: (error) => {},
      });
  }

  changeTheUserType(type: string) {
    this.selectedUserType = type;
    this.filterItemsBasedOnUserRoles()
    this.clearSelected();
  }

  logout() {
    let user: string = this.auth
      .getOffStandardUser()
      .UserRole.toString()
      .toUpperCase();

    if (user === USER_ROLE.OFFSTAND) {
      this.router.navigate(["smartTag/off-standard-requests-options"]);
    } else if (user === USER_ROLE.WORKJOB) {
      this.router.navigate(["smartTag/off-standard-requests"]);
    } else {
      this.router.navigate(["smartTag/clocking"]);
      this.auth.clearOffStandardUser();
    }
  }

  resetSelectedItem(): LeaderOffStandRequests {
    return {
      description: "",
      JobResponsible:"",
      id: -1,
      FactoryCD: "",
      FistName: "",
      JobRequestOn: "",
      JobStart: "",
      LastName: "",
      LineID: -1,
      Section: "",
      TransID: -1,
      cOffStandardDescription: "",
      confimationStatus: false,
      startButtonDesc: "",
      stopButtonDesc: "",
      hoursSinceStart: "",
      cOffstandardGroup: "",
      nJobRollUserID: -1,
    };
  }

  deleteSelected(item: LeaderOffStandRequests) {
    item.confimationStatus = !item.confimationStatus;
    item.startButtonDesc = "Transfer";
    this.selectItems = this.selectItems.filter(
      (searchItem) => searchItem.TransID !== item.TransID
    );

    
  }

  clearSelected() {
    this.selectItems = [];
    this.selectedPerson = {
      JobCat: "",
      JobuserID: -1,
      cFirstName: "",
      cLastName: "",
      Role: "",
      EPF_No: -1,
    };
  }

  resetSelectedPerson(){
    return   this.selectedPerson = {
      JobCat: "",
      JobuserID: -1,
      cFirstName: "",
      cLastName: "",
      Role: "",
      EPF_No: -1,
    };
  }

  confirmProcess(item: LeaderOffStandRequests) {
    item.confimationStatus = !item.confimationStatus;

    // start button description change logic
    if (item.confimationStatus) {
      item.startButtonDesc = "Cancel";
      // add item to selected delete array
      const itemExists = this.selectItems.some(
        (searchItem) => searchItem.TransID === item.TransID
      );

      if (!itemExists) {
        this.selectItems.push(item);
      }
    } else {
      item.startButtonDesc = "Transfer";
      // add item to selected delete array
      const itemExists = this.selectItems.some(
        (searchItem) => searchItem.TransID === item.TransID
      );

      if (itemExists) {
        this.selectItems = this.selectItems.filter(
          (searchItem) => searchItem.TransID !== item.TransID
        );
      }
    }
  }


  updateInALoop():Promise<number>{

    return new Promise((resolve,reject)=>{
      let length: number = this.selectItems.length;
      let successCount: number = 0;
      let completedCount: number = 0;
  
      for (let i = 0; i < length; i++) {
        let currentItem: LeaderOffStandRequests = this.selectItems[i];
       
        this.service
          .updateTransfer(
            currentItem.TransID,
            this.auth.getOffStandardUser().nUserID,
            currentItem.nJobRollUserID,
            this.selectedPerson.JobuserID
          )
          .subscribe({
            next: (value) => {
              successCount++;
              this.stopLoading()
              this.deleteSelected(currentItem);
              console.log('completed!')
              this.notification.openSuccessSnackBar("Transfer Completed!");
            },
            error: (error) => {
              this.stopLoading()
             
              this.notification.openErrorSnackBar(error.response.data.message);
            },
            complete: () => {
              completedCount++;
              // Resolve the promise when all items have been processed
              if (completedCount === length) {
                if (successCount > 0) {
                  resolve(successCount);
                } else {
                  reject(successCount);
                }
              }
            } 
          });
      }

    })
    
  }

  // submits selected items
  onSubmit(): void {
    this.startLoading();
    if (this.selectedPerson.JobuserID === -1) {
      this.notification.openErrorSnackBar(
        "Please select a transferring user first"
      );
      this.stopLoading()
      return;
    }

    this.updateInALoop()
    .then((res)=>{
      this.filterItemsBasedOnUserRoles()
    })
    .catch((err)=>{
      this.filterItemsBasedOnUserRoles()
    })
  }

  ngOnDestroy() {
    if (this.buttonClickListener) {
      this.buttonClickListener();
    }

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }

}
