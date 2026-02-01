import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { AuthenticationService } from "src/app/core/services/auth.service";
import { NotificationService } from "src/app/core/services/notification.service";
import {
  OffStandRequestsManage,
  UPDATE_STATUS,
} from "src/app/shared/smarttag-models";
import { OffStandardService } from "src/app/smart-tag-services/off-standard.service";
import Keyboard from "simple-keyboard";

@Component({
  selector: "app-off-standard-request-manage",
  templateUrl: "./off-standard-request-manage.component.html",
  styleUrls: ["./off-standard-request-manage.component.css"],
})
export class OffStandardRequestManageComponent implements OnInit, OnDestroy {
  
  @ViewChild("hkeyInput") hkeyInputRef!: ElementRef;

  constructor(
    private auth: AuthenticationService,
    private service: OffStandardService,
    private notification: NotificationService,
    private router: Router,

  ) {
   
  }

  items: OffStandRequestsManage[] = [];

  foundItems: OffStandRequestsManage[] = [];
  paginatedItems: OffStandRequestsManage[] = [];
  currentPage: number = 1;
  itemsPerPage: number = 5;

  description: string = "";
  userName: string = "";
  lastName: string = "";
  jobStartTime: string = "";
  sectionName: string = "";
  requestedDate: string = "";
  jobAssignTo: string = "";

  selectDeletedItems: OffStandRequestsManage[] = [];

  isScrolled = false;

  isLogged:boolean = false;

  @HostListener("window:scroll", [])
  onWindowScroll() {
    const offset =
      window.pageYOffset ||
      document.documentElement.scrollTop ||
      document.body.scrollTop ||
      0;
    this.isScrolled = offset > 0;
  }

  ngOnInit(): void {
    this.service.assignToken();
    this.getRequests();
  }


  isLoaded:boolean = false;

  startLoading(){
    this.isLoaded = true;
  }

  stopLoading(){
    this.isLoaded = false;
  }

  getRequests() {
    this.startLoading();
    this.service
      .monitorOffStandards(this.auth.getCurrentUser().FactoryCode)
      .subscribe({
        next: (value: any) => {
          this.items = value;
          this.foundItems = this.items;
          this.paginateItems();
          this.stopLoading();
        },
        error: (error) => {
          this.stopLoading();
        },
      });
  }

  deleteSelected() {
    for (let i = 0; i < this.selectDeletedItems.length; i++) {
      this.updateRequest(
        UPDATE_STATUS.COMPLETE,
        this.selectDeletedItems[i].nTransactionId
      );
    }

    this.selectDeletedItems = [];
  }

  confirmProcess(item: OffStandRequestsManage) {
    item.confimationStatus = !item.confimationStatus;

    // start button description change logic
    if (item.confimationStatus) {
      item.deleteButtonDesc = "Cancel";

      // add item to selected delete array
      const itemExists = this.selectDeletedItems.some(
        (searchItem) => searchItem.nTransactionId === item.nTransactionId
      );

      if (!itemExists) {
        this.selectDeletedItems.push(item);
      }
    } else {
      item.deleteButtonDesc = "Delete";

      // add item to selected delete array
      const itemExists = this.selectDeletedItems.some(
        (searchItem) => searchItem.nTransactionId === item.nTransactionId
      );

      if (itemExists) {
        this.selectDeletedItems = this.selectDeletedItems.filter(
          (searchItem) => searchItem.nTransactionId !== item.nTransactionId
        );
      }
    }
  }

  // toggle the status of the selected item
  toggleItemStatus(item: OffStandRequestsManage): void {
    this.updateRequest(UPDATE_STATUS.COMPLETE, item.nTransactionId);

    const itemExists = this.selectDeletedItems.some(
      (searchItem) => searchItem.nTransactionId === item.nTransactionId
    );

    if (itemExists) {
      this.selectDeletedItems = this.selectDeletedItems.filter(
        (searchItem) => searchItem.nTransactionId !== item.nTransactionId
      );
    }
  }

  // sending the relevant api to update
  updateRequest(status: string, jobId: number): void {
    this.service
      .updateOffStandards(this.auth.getOffStandardUser().nUserID, jobId, status)
      .subscribe({
        next: (value: any) => {
          this.notification.openSuccessSnackBar("Job Cancelled!");
          this.items = this.items.filter(
            (searchItem) => searchItem.nTransactionId !== jobId
          );
          this.foundItems = this.items;
          this.paginateItems();
        },
        error: (error) => {
          this.notification.openErrorSnackBar(error);
        },
      });
  }

  applyFind() {
    this.foundItems = this.items.filter(
      (item) =>
        item.cOffStandardDescription?.toLowerCase().includes(this.description.toLowerCase()) &&
        item.cSectionName?.toLowerCase().includes(this.sectionName.toLowerCase()) &&
        item.FullName?.toLowerCase().includes(this.userName.toLowerCase()) &&
        item.JobAssingto?.toLowerCase().includes(this.jobAssignTo.toLowerCase())
      // item.cJob_Start_Time?.includes(this.jobStartTime) &&
      // item.dOffStad_Request_Date?.includes(this.requestedDate)
    );

    this.paginateItems();
  }

  paginateItems(): void {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedItems = this.foundItems.slice(startIndex, endIndex);

    if (this.totalPages < this.currentPage) {
      this.goToPage(1);
    } else if (this.totalPages === 0) {
      this.goToPage(1);
    }
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.paginateItems();
  }

  get totalPages(): number {
    return Math.ceil(this.foundItems.length / this.itemsPerPage);
  }

  // login

  inputs = {
    hkey: "",
    email: "",
    password: "",
  };

  keyboard: Keyboard;
  lastSelectedInputName: string;
  showKeyboard: boolean = true;
  show: boolean = false;

  inputName:string = "";
  hide:boolean = true;

  getHkeyValue(): string {
    return this.hkeyInputRef.nativeElement.value;
  }

  onInputFocus = (event: any) => {

    if(!this.keyboard) return;

    this.inputName = event.target.id;
    this.keyboard.setOptions({
      inputName: event.target.id,
    });
  };

  onInputChange = (event: any) => {

    if(!this.keyboard) return;

    this.keyboard.setInput(event.target.value, event.target.id);

  };

  onChangeRfid(event: any):void{

    if(this.keyboard){
        this.keyboard.setInput(event.target.value, event.target.id);
    }
    
    this.inputs.email = '';
    this.inputs.password = '';

  }

  togglePasswordVisibility(): void {
    this.hide = !this.hide;
  }

  
  onChange = (input: string) => {
    var inputField = "this.inputs." + this.inputName;
    inputField = input;

    let caretPosition = this.keyboard.caretPosition;

    if (caretPosition !== null)
      this.setInputCaretPosition(
        document.querySelector(`#${this.inputName}`),
        caretPosition
      );
  };

  setInputCaretPosition = (elem: any, pos: number) => {
    if (elem.setSelectionRange) {
      elem.focus();
      elem.setSelectionRange(pos, pos);
    }
  };

  onKeyPress = (button: string) => {
    if (button === "{shift}" || button === "{lock}") this.handleShift();
  };

  triggerLogin() {
    this.service.loginUsingRFID(this.getHkeyValue()).subscribe({
      next:(value:any)=>{
        // validate claim id given for the user

        this.service.validateClaim(value.nUserID).subscribe({
          next:(value)=>{
            this.notification.openSuccessSnackBar('Login success');
            this.showKeyboard = true;
            this.isLogged = true;
          },
          error:(error)=>{
            this.notification.openErrorSnackBar(error)
            this.isLogged = false;
          }
        })
      },
      error:(error)=>{

      }
    })
    this.inputs.hkey = '';
    this.inputs.email = '';
    this.inputs.password = '';
  }

  handleShift = () => {
    let currentLayout = this.keyboard.options.layoutName;
    let shiftToggle = currentLayout === "default" ? "shift" : "default";

    this.keyboard.setOptions({
      layoutName: shiftToggle,
    });
  };

  showHideKeyboard() {
    
    if (this.keyboard == null) {
      this.keyboard = new Keyboard({
        debug: false,
        inputName: this.inputName,
        onChange: (input) => this.onChange(input),
        onKeyPress: (button) => this.onKeyPress(button),
        preventMouseDownDefault: false, // If you want to keep focus on input make this true
      });
      this.keyboard.replaceInput(this.inputs);
    }
    if (this.showKeyboard) {
      this.showKeyboard = false;
    } else {
      this.showKeyboard = true;
    }
    
  }

  ngOnDestroy(): void {
    this.auth.clearOffStandardUser();
  }

  onButtonClick():void{
    this.login()
  }

  async login(): Promise<void> {
    const email = this.inputs.email;
    const password = this.inputs.password;


    return new Promise((resolve, reject) => {

      //check whether a valid user
      this.auth.login(email, password).subscribe(
        (result) => {
     
          if (result.token) {
            
            // if valid getting user id 
            this.service.getUserID(email).subscribe(
              {
                next:(value:any)=>{

                  // validate claim id given for the user
                  this.service.validateClaim(value[0].nUserID).subscribe({
                    next:(value)=>{
                      this.notification.openSuccessSnackBar('Login success');
                      this.isLogged = true;
                      resolve()
                    },
                    error:(error)=>{
                      this.notification.openErrorSnackBar(error)
                      this.isLogged = false;
                      reject();
                    }
                  })
                },
                error:(error)=>{
                  this.isLogged = false;
                  reject();
                }
              }
            )
        
          }
        },
        (error) => {
          this.isLogged = false;
          this.notification.openErrorSnackBar('Invalid Login')
          reject();
        }
      );

    });
  }

  logout() {
    this.router.navigate(["smartTag/clocking"]);
  }
}
