import {
  ChangeDetectorRef,
  Component,
  OnInit,
  ViewEncapsulation,
} from "@angular/core";
import { Router } from "@angular/router";
import {
  UntypedFormControl,
  Validators,
  UntypedFormGroup,
  FormGroup,
  FormBuilder,
} from "@angular/forms";
import { Title } from "@angular/platform-browser";
import { AuthenticationService } from "src/app/core/services/auth.service";
import { NotificationService } from "src/app/core/services/notification.service";
import * as moment from "moment";
import { TInfoService } from "src/app/smart-tag-services/postterminalinfo.service";
import { TokenService } from "src/app/smart-tag-services/token.service";
import { environment } from "src/environments/environment.prod";
import { Injectable } from "@angular/core";
import { async, empty, Observable, throwError } from "rxjs";
import axios from "axios";
import { SharedService } from "src/app/smart-tag-services/shared.service";
import { MatSnackBar } from "@angular/material/snack-bar";
import { CookieService } from "ngx-cookie-service";
import Keyboard from "simple-keyboard";
import { Location } from "@angular/common";
import { ViewChild, ElementRef, AfterViewInit } from "@angular/core";
import { RfidLoginService } from "src/app/smart-tag-services/rfid-login.service";
import { UserMenuService } from '../../../smart-tag-services/user-menu.service';
import { catchError, tap } from 'rxjs/operators';
import Swal from 'sweetalert2';

@Component({
  selector: "app-login",
  encapsulation: ViewEncapsulation.None,
  templateUrl: "./login.component.html",
  styleUrls: ["./login.component.css"],
})
export class LoginComponent implements OnInit, AfterViewInit {
  @ViewChild("hkeyInput") hkeyInputRef!: ElementRef;
  @ViewChild("loginButton") loginButton!: ElementRef;
  @ViewChild('hkeyInput', { static: false }) hkeyInput!: ElementRef;
  
  
  
  
  
  
  
  async triggerLogin() {
    console.log("abc");
    this.inputs.hkey = '';
    // this.username = this.inputs.email;
   
    await this.performLogin(); 
   
    
   

  await this.subscribepostRfid();
  await this.subscribeUserID();
  await this.updateUID();
  // this.setCurrentUser();
  }

  getHkeyValue(): string {
    this.cdRef.detectChanges();  // Ensure view is updated
    return this.hkeyInputRef.nativeElement.value;
  }

  loginForm!: UntypedFormGroup;
  rememberMe: boolean = false;
  inputName = "";
  inputs = {
    hkey: "",
    email: "",
    password: "",
  };

  ngAfterViewInit() {
    // This method is now defined, and you can add your logic here if needed
    // this.focusHkeyInput()
  }

  focusHkeyInput(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.hkeyInput && this.hkeyInput.nativeElement) {
        this.hkeyInput.nativeElement.focus();
        resolve(); // Resolve the promise if focus is successful
      } else {
        reject('Element reference not found'); // Reject if the element is not available
      }
    });
  }

  menus: any[] = [];
  loading!: boolean;
  token: any;
  private baseUrl: string = environment.apiUrl + "/api/v2/Clocking";
  private baseurl2: string = environment.apiUrl + "api/v1/TerminalInfor";
  private baseurl3: string = environment.apiUrl + "api/v1/Userinformation/SFL";

  private receivedData: any;
  private LID: any;
  private PID: any;
  private JID: any;
  Jobvalue: any;
  Profilevalue: any;
  Sectionvalue: any;
  IP: any;
  private LineChange: any;
  private OperationChange: any;
  asset: string | null = null;
  hide = true;
  rfd: string;
  ls: string;
  private TerID: any;
  UID: any;
  RID: any;
  username: string = "";
  cvalid: string = "";
  UN: string ="";

  // email: string;
  // password: string;
  // hkey: string;
  private lc: any;
  rfidValue: string;
  UUNLogin: string;
  // Constructor with injected services
  keyboard: Keyboard;
  lastSelectedInputName: string;
  showKeyboard: boolean = true;
  show: boolean = false;
  //private baseUrl:string = environment.apiUrl+'api/v2/Clocking';
  constructor(
    private router: Router,
    private titleService: Title,
    private notificationService: NotificationService,
    private authenticationService: AuthenticationService,
    private TInfoService: TInfoService,
    private TokenService: TokenService,
    private SharedService: SharedService,
    private snackBar: MatSnackBar,
    private CookieService: CookieService,
    private cdRef: ChangeDetectorRef,
    private Location: Location,
    private fb: FormBuilder,
    private userMenuService: UserMenuService,
    
  ) {
    
    history.pushState(null, "", location.href);
    window.onpopstate = () => {
      history.pushState(null, "", location.href);
    };
  }

  // Lifecycle hook runs after Angular has initialized the component
  ngOnInit() {

    this.startKeyboard();
    
    this.authenticationService.logout(); // Ensure user is logged out on component init
    this.createForm(); // Initialize the form

    if (localStorage.getItem("rememberMe") === "true") {
      this.inputs.email = localStorage.getItem("email") || "";
      this.inputs.password = localStorage.getItem("password") || "";
      this.rememberMe = true;
    }
    // Auto-fill email and password if saved in localStorage
    const email = localStorage.getItem("email");
    const password = localStorage.getItem("password");
    if (email && password) {
      this.loginForm.patchValue({
        email: email,
        password: password,
        rememberMe: true,
      });

      window.addEventListener("popstate", (event) => {
        // Prevent the default behavior
        event.preventDefault();
        // Handle the back navigation by navigating to the same page
        this.router.navigateByUrl(this.router.url);
      });

    }

   
  }

  togglePasswordVisibility(): void {
    this.hide = !this.hide;
  }

  onInputChangee(event: Event): void {
    // Handle input change
  }

  onInputFocuse(event: FocusEvent): void {
    // Handle input focus
  }

  preventMouseDownDefault: false; // If you want to keep focus on input make this true

  onSubmit() {
    if (this.rememberMe) {
      // Save email and password to local storage
      localStorage.setItem("email", this.inputs.email);
      localStorage.setItem("password", this.inputs.password);
      localStorage.setItem("rememberMe", "true");

    } else {
      // Clear email and password from local storage
      localStorage.removeItem("email");
      localStorage.removeItem("password");
      localStorage.setItem("rememberMe", "false");
    }

    // Proceed with login logic
    console.log("Logging in with", this.inputs.email, this.inputs.password);
  }

  onInputFocus = (event: any) => {
    this.inputName = event.target.id;
    this.keyboard.setOptions({
      inputName: event.target.id,
    });
  };

  setInputCaretPosition = (elem: any, pos: number) => {
    if (elem.setSelectionRange) {
      elem.focus();
      elem.setSelectionRange(pos, pos);
    }
  };

  getCookieValue(name: string): string | null {
    const nameLenPlus = name.length + 1;
    return (
      document.cookie
        .split(";")
        .map((c) => c.trim())
        .filter((cookie) => {
          return cookie.substring(0, nameLenPlus) === `${name}=`;
        })
        .map((cookie) => {
          return decodeURIComponent(cookie.substring(nameLenPlus));
        })[0] || null
    );
  }

  selectedFactory: string = "";
  // Initializes the login form with default values
  
  
  private createForm() {
    const savedUserEmail = localStorage.getItem("email");
    const savedPassword = localStorage.getItem("password"); // Note: Storing passwords in localStorage is insecure

    this.loginForm = new UntypedFormGroup({
      email: new UntypedFormControl(savedUserEmail || ""),
      password: new UntypedFormControl(savedPassword || ""),
      hkey: new UntypedFormControl(""),
      rememberMe: new UntypedFormControl(savedUserEmail !== null),
    });
  }

  onInputChange = (event: any) => {
    this.keyboard.setInput(event.target.value, event.target.id);
  };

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

  onKeyPress = (button: string) => {
    if (button === "{shift}" || button === "{lock}") this.handleShift();
  };

  handleShift = () => {
    let currentLayout = this.keyboard.options.layoutName;
    let shiftToggle = currentLayout === "default" ? "shift" : "default";

    this.keyboard.setOptions({
      layoutName: shiftToggle,
    });
  };

  getfactorycode() {
    const factoryValue = this.SharedService.getFactoryValue();
    console.log("Factory Value in LoginComponent:", factoryValue);
  }

  navigateToResetPassword() {
    this.router.navigate(["login/password-reset-request"]);
    console.log("Reset password clicked");
  }

  navigateToDashboard(): void {
    this.router.navigate(["/smartTag/clocking"]); // Corrected navigation
  }

  //         && (this.inputs.email != '' && this.inputs.password != '') ||
  // ((this.rfd != '') && this.inputs.email == '' && this.inputs.password == '')) {
  // alert("Please fill the empty fields");

  // Method to check if user is logged in and show an error message if not
  async checkUserLoggedIn(): Promise<void> {
    // Get current user and RFID data
    const currentUser = localStorage.getItem("currentUser");
    const rfidData = this.getHkeyValue();
    this.rfd = rfidData;

    if (
      (this.inputs.email != "" &&
        this.inputs.password != "" &&
        this.rfd == "") ||
      (this.inputs.email == "" && this.inputs.password == "" && this.rfd != "")
    ) {
      // Handle the case where the user is not logged in
      this.router.navigate(["/auth/login"]);
    } else if (!currentUser && !rfidData) {
     
      this.router.navigate(["/auth/login"]);
      // Handle the case where the user is logged in
      console.log("User is logged in.");
     
    }
    
  }

 
  async onButtonClick() {

  
    console.log("bcd");
    
    
    this.username = this.inputs.email;
    
 

    await this.handleLogin();
    
    this.performLogin();
 
  
  // await this.subscribepostRfid(); OBC

    await this.subscribeUserID();
    await this.updateUID();
    await this.setCurrentUser();
    await this.logincheck();

  }





  async waitForRID() {
    return new Promise((resolve) => {
      const checkRID = () => {
        if (this.RID && this.RID.trim() !== "") {
          resolve(this.RID); // Resolve the promise with the RID value
        } else {
          requestAnimationFrame(checkRID); // Check again in the next animation frame
        }
      };
      
      checkRID(); // Initial check
    });
  }


  getCookieValues(cookieName: string): string[] {
    const cookieValue = this.CookieService.get(cookieName);
    try {
      // Assuming cookie value is a JSON string of an array
      return JSON.parse(cookieValue) || [];
    } catch (e) {
      console.error('Error parsing cookie value:', e);
      return [];
    }
  }

  // Remove the last value from the cookie
  removeLastValueFromCookie(cookieName: string) {
    let values = this.getCookieValues(cookieName);

    if (values.length >= 2) {
      // Remove the last value
      values.pop();

      // Update the cookie with the remaining values
      this.CookieService.set(cookieName, JSON.stringify(values), { expires: new Date(new Date().getFullYear() + 100, 11, 31) });
      console.log('Updated cookie value:', values);
    } else {
      console.log('Cookie does not contain two values.');
    }

  }

 

  updateUID() { // Timeout duration in milliseconds (default is 5000 ms)
    return new Promise((resolve, reject) => {
      // Create a timeout promise
    
  
      // Create the actual update promise
      const updatePromise = new Promise((resolveUpdate, rejectUpdate) => {
        try {
          let currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
    
  
          localStorage.setItem("currentUser", JSON.stringify(currentUser));
          resolveUpdate("User updated successfully");
        
        } catch (error) {

        }
      });
  
      // Use Promise.race to handle whichever promise settles first
      Promise.race([updatePromise])
        .then(resolve)
        .catch(reject);
    });
  }

  setCurrentUser(): Promise<any> {
    return new Promise((resolve, reject) => {
      // Step 1: Ensure required data (like this.receivedData) is present
      if (this.receivedData !== null && this.receivedData !== undefined) {
        try {
          // Step 2: Retrieve the existing currentUser from localStorage (or initialize if empty)
          let currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
  
          // Validate that currentUser is an object, otherwise initialize it properly
          if (typeof currentUser !== 'object' || currentUser === null) {
            currentUser = {
              token: '',
              username: '',
              RoleID: null,
              expiration: new Date(Date.now() + 23 * 60 * 60 * 1000), // Set future expiration
            };
          }
  
          // Step 3: Populate the currentUser object with necessary properties
          currentUser.token = this.token ?? currentUser.token;
          currentUser.asset = this.asset ?? null; // Optional asset
          currentUser.FactoryCode = this.receivedData.trim(); // Factory code is mandatory
          currentUser.LineID = this.LID ?? null;
          currentUser.LineChange = this.LineChange ?? false;
          currentUser.OperationChange = this.OperationChange ?? false;
          currentUser.ProfileID = this.PID ?? null;
          currentUser.JID = this.JID ?? null;
          currentUser.Job = this.Jobvalue?.trim() ?? "N/A"; // Provide default if Job value is missing
          currentUser.profile = this.Profilevalue?.trim() ?? "N/A";
          currentUser.section = this.Sectionvalue?.trim() ?? "N/A";
          currentUser.UserID = this.UID ?? null;
          currentUser.IP = this.IP ?? '0.0.0.0'; // Provide a default IP address if unavailable
          currentUser.expiration = new Date(Date.now() + 23 * 60 * 60 * 1000); // Expiration time (23 hrs)
          currentUser.username = this.inputs.email?.trim() ?? "Unknown User"; // Default if email is missing
          currentUser.RoleID = this.RID ?? 0; // Role ID must be provided, default to 0 if missing
          currentUser.role = "user";
          currentUser.isAdmin = currentUser.isAdmin ?? false; // Default admin flag
  
          // Step 4: Save the updated currentUser object in localStorage
          localStorage.setItem("currentUser", JSON.stringify(currentUser));
  
          // Step 5: Confirm update with debugging
          const updatedUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
          console.log("Updated User:", updatedUser);
  
          // Step 6: Resolve the promise with the updated user
          resolve(updatedUser);
        } catch (error) {
          // Handle any errors during the update process
          console.error("Error updating current user:", error);
          reject(error);
        }
      } else {
        console.error("Received data is null or undefined.");
        // Reject the promise if required data is missing
        reject(new Error("Received data is null or undefined."));
      }
    });
  }
  
  

 

  handleLogin() {
    return new Promise((resolve, reject) => {
      this.login()
        .then((result) => {
          this.subscribeToFtycode()
            .then(() => {
              const checkUIDInterval = setInterval(() => {
                if (this.UID) {
                  clearInterval(checkUIDInterval); // Stop checking once UID is available
                  console.log("final login", this.PID);
                  Swal.fire({
                    title: 'Success',
                    text: 'Login Successful.',
                    icon: 'success',
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#0797a0'
                  });
  
                  if (this.PID === 1 ) {
                    
                    console.log("Sending Asset: ", this.asset);
                    console.log("SendingUID: ", this.UID);
                    this.authenticationService.checkScanPaySheetLogin(this.asset, this.UID)
                    
                      .subscribe({
                        next: (access: any) => {
                          // Check the response inside the subscription
                          console.log("Access:  ", access);
                          if (access.success == true) {
                            console.log("Access Granted", access);
                            this.router.navigate(["/smartTag/rfidScanning"]); 
                          } else {
                            console.log("Access Denied", access.success);
                            alert("Access Denied. Please contact the administrator.");
                            return;
                          }
                        },
                        error: (err: any) => {
                          console.error("Error during access check:", err);
                          alert("An error occurred while checking access.");
                        }
                      });
                  } else if (this.PID === 2) {
                    this.router.navigate(["/dashboard"]);
                  } else if (this.PID === 3) {
                    this.router.navigate(["/smartTag/clocking"]); 
                  } else if (this.PID === 4) {
                    this.router.navigate(["/smartTag/off-standard-requests-manage"]);
                  }
  
                  this.updateUID();
                  console.log("Received D", this.receivedData);
                  resolve(result);
                }
              }, 100); // Check every 100ms for the UID
  
              // Optional timeout to prevent indefinite waiting
              setTimeout(() => {
                if (!this.UID) {
                  clearInterval(checkUIDInterval); // Stop checking after timeout
                  reject(new Error("UID not received within timeout period"));
                }
              }, 3000);
            })
            .catch((error) => {
              reject(error);
            });
        })
        .catch((error) => {
          console.error("An error occurred during login:", error);
          reject(error);
        });
    });
  }
  
  
  
  
  

  async log() {
   
    this.setCurrentUser();
    return new Promise((resolve, reject) => {
      console.log("Log Inside");
      const username = "pwcteam@star.lk";
      const password = "123456";
  
      this.TokenService.login(username, password).subscribe({
        next: (response: any) => {
          //console.log("Login token:", response);
          this.token = response;
          resolve(response);
        },
        error: (error: any) => {
          console.error("Error:", error);
          reject(error);
        },
      });
    });
  }
  

  getProfile(rfid: string): Observable<any> {
    console.log("Great");
    const url = `${this.baseUrl}/GetLoginEmployee?rfid=${rfid}`;
    console.log("Request URL:", url);
    console.log("Using Tokens:", this.token);
 
    if (!this.token) {
      console.error("Token is missing");
      return throwError(() => new Error("Authentication token is missing"));
    }

    const authHeader = `bearer ${this.token}`;

    return new Observable((observer) => {
      axios
        .get(url, {
          headers: {
            Authorization: authHeader,
          },
        })
        .then((response) => {
          console.log("API response:", response.data);
          if (response.data && response.data.length > 0) {
            observer.next(response.data);
            observer.complete();
            this.loading = false;
            
          } else {
            console.log("Login unsuccessful. Empty array received.");
          }
        })
        .catch((error) => {
          console.log("Error on Service:", error);
          if (error.response && error.response.status === 404) {
            console.log("The requested resource was not found.");
            observer.error("The requested resource was not found.");
          } else {
            observer.error(error);
          }
        })
        .finally(() => {
          console.log("Request finished");
        });
    });
  }

  logEnter() {
    console.log("Enter key pressed after login");
  }

  getFtycode(): Promise<any> {
    console.log("Getting Factory Code");
    this.TerID = this.getCookieValue("DEVICE_SERIAL");

    const deviceSerial = this.getCookieValue("DEVICE_SERIAL");

    console.log("DS:  " + deviceSerial);

    const url = `${this.baseurl2}/${deviceSerial}`;
    console.log("Request URL:", url);
    console.log("Using Tokens for factory code:", this.token);

    if (!this.token) {
      console.error("Token is missing");
      return Promise.reject(
        new Error("Authentication token is missing in Factory")
      );
    }

    const authHeader = `bearer ${this.token}`;

    return new Promise((resolve, reject) => {
      axios
        .get(url, {
          headers: {
            Authorization: authHeader,
          },
        })
        .then((response) => {
          console.log("API response:", response.data);
          resolve(response.data);
        })
        .catch((error) => {
          console.log("Error on Service:", error);
          if (error.response && error.response.status === 404) {
            console.log("The requested resource was not found.");
            reject("The requested resource was not found.");
          } else {
            reject(error);
          }
        })
        .finally(() => {
          console.log("Request finished");
        });
    });
  }

  subscribeToFtycode(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.getFtycode()
        .then((data) => {
          console.log("Received datas----------------------:", data);

          const specificData = [{ "": 0 }];
          if (JSON.stringify(data) === JSON.stringify(specificData)) {
            this.cvalid="T"
           
            
        }

          if (
            data[0].hasOwnProperty("cFtyCD") &&
            data[0].cFtyCD.trim() !== ""
          ) {
            this.receivedData = data[0].cFtyCD;
            console.log("Factory Codei:", this.receivedData);
            console.log("LID: " + data[0].nLineID);
            this.LID = data[0].nLineID;
            this.PID = data[0].nProfileID;
            this.JID = data[0].nJobID;
            this.LineChange = data[0].bLineChange;
            this.OperationChange = data[0].bOperationChange;
            this.Jobvalue = data[0].cJobDescription;
            this.Profilevalue = data[0].cProfileName;
            this.Sectionvalue = data[0].cSectionName;
            this.IP = data[0].cIP_Address;
            // this.updateCurrentUser();
            resolve();
          } else {
            console.log("Factory Code is empty or not present.");

            let currentUser = JSON.parse(
              localStorage.getItem("currentUser") || "{}"
            );
            currentUser.FactoryCode = "SFL";

            localStorage.setItem("currentUser", JSON.stringify(currentUser));
          }
        })
        .catch((error) => {
          console.error("Error:", error);
          reject(error);
        });
    });
  }

  async login(): Promise<void> {
    const email = this.inputs.email;
    const password = this.inputs.password;

    this.loading = true; // Show loading indicator
    this.asset = this.getCookieValue("DEVICE_SERIAL");
    return new Promise((resolve, reject) => {
      
      this.authenticationService.login(email, password).subscribe(
        (result) => {
          if (result.token) {
 
            console.log("token is here:", result.token);
            this.loading = false; // Hide loading indicator
            // Navigate to dashboard
            this.token = result.token;
            this.setWithExpiry();
        
                    console.log(new Date(new Date().getTime()))
                    resolve();
                this.subscribeUserID();
            // alert("Login Successful using username and password")
          } else {
            this.loading = false; // Hide loading indicator
            this.ngOnInit(); // Reinitialize component
            this.logincheck();
            this.UUNLogin = "UN"
            if(this.inputs.email && this.inputs.password && this.UUNLogin == "UN" ){
              alert("Incorrect Username & Password")
             }
            reject(new Error("Login failed"));
            // this.router.navigate(["/auth/login"]);
            this.checkUserLoggedIn();
          }
        },
        (error) => {
          this.loading = false; // Hide loading indicator
          reject(error);
        }
      );
      // this.username = this.inputs.email;
      // console.log("Username is ", this.username)
    });
  }

  setWithExpiry() {
    const now = new Date();
    const expirationTime = now.getTime() + 24 * 60 * 60 * 1000;
    const item = { expirationTime };
    localStorage.setItem("TimeLeft", JSON.stringify(expirationTime));
  }

  // Navigates to the password reset request page
  resetPassword() {
    this.router.navigate(["/auth/password-reset-request"]);
  }

  // Checks the input length and navigates to the dashboard if criteria are met
  checkInput(event: Event) {
    const input = (event.target as HTMLInputElement).value;
    if (input.length === 10) {
      this.router.navigate(["/dashboard"]);
    }
  }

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
    this.cdRef.detectChanges();
  }

  startKeyboard() {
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
  }

  async performLogin(): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    console.log("JID Triggered.", this.JID);

    const email = this.loginForm.get("email")?.value;
    const password = this.loginForm.get("password")?.value;

    if (email !== "" && password !== "") {
      resolve();
      return;
    }

    const rfidData = this.getHkeyValue();
    this.asset = this.getCookieValue("DEVICE_SERIAL");

    this.log()
      .then((response) => {
        this.getLogin(rfidData).subscribe({
          next: (data) => {
            console.log("Subscription Triggered -------------", response);
            console.log("Login data received:", data);
            console.log("final login", this.PID);

            this.subscribepostRfid();
            this.waitForRID();

            if (this.PID === 1 || this.PID === 2) {
              console.log("HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH")
              console.log("Sending Asset: ", this.asset);
              console.log("SendingUID: ", this.UID);

              this.authenticationService.checkScanPaySheetLogin(this.asset, this.UID)

                .subscribe({
                  next: (access: any) => {
                    console.log("Accessssssssssssssssssssssssssssss:  ");
                    console.log("Accessssssssssssssssssssssssssssss:  ", access);
                    if (access.success === true) {
                      console.log("Access Granted", access);
                      this.router.navigate(["/smartTag/rfidScanning"]);
                    } else {
                      console.log("Access Denied", access.success);
                      alert("Access Denied. Please contact the administrator.");
                      return;
                    }
                  },
                  error: (err: any) => {
                    console.error("Error during access check:", err);
                    alert("An error occurred while checking access.");
                  },
                  complete: () => {
                    console.log("Access check completed");
                    resolve(); // Resolve only after access check is complete
                  }
                });
            } else if (this.PID === 2) {
              this.router.navigate(["/dashboard"]);
              resolve(); // Resolve the promise for successful navigation
            } else if (this.PID === 3) {
              this.router.navigate(["/smartTag/clocking"]);
              resolve(); // Resolve the promise for successful navigation
            } else if (this.PID === 4) {
              this.router.navigate(["/smartTag/off-standard-requests-manage"]);
              resolve(); // Resolve the promise for successful navigation
            } else {
              console.log("Unhandled PID value:", this.PID);
              alert("Unhandled PID value. Please try again or contact support.");
              reject(new Error("Unhandled PID value"));
            }

            this.updateUID();
          },
          error: (error) => {
            console.error("Login failed:", error);
            reject(error);
          },
          complete: () => console.log("Login request completed"),
        });
      })
      .catch((error) => {
        console.error("Login process failed:", error);
        reject(error);
      });

    return rfidData;
  });
}


  logincheck(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      // Check conditions

      let currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "{}"
      );

      if (
         (this.router.url === "/dashboard" ||
          this.router.url === "/smartTag/clocking" ||
          this.router.url === "/smartTag/rfidScanning" ||
          this.router.url === "/smartTag/off-standard-requests-manage")) 
          
      {
        
        resolve(); // No value is passed
      } 
      else if (this.cvalid === "T") {
        alert("Incorrect Cookie Value. Retry.");
        reject(); // No value is passed
      } 
      // else if(this.inputs.hkey === '' && this.inputs.email === '' && this.inputs.hkey === ''){
      //   alert("Incorrect Credentials. Retry.");
      //   reject(); // No value is passed
      // }
      else if (!currentUser || Object.keys(currentUser).length === 0){
        // alert("Incorrect Credentials. Retry.");
        this.router.navigate(["/auth/login"]);
      }
    });
  }
  
  

  getLogin(rfid: string): Observable<any> {
    
    //console.log("Great");
    //console.log("RFID IS", rfid);
    this.rfidValue = rfid;
    this.subscribeToFtycode();
    const url = `${this.baseUrl}/GetLoginEmployee?rfid=${rfid}`;
    //console.log("Request URL:", url);
    //console.log("Using Tokens:", this.token);
    
    if (!this.token) {
      alert("Token is missing");
      return throwError(() => new Error("Authentication token is missing"));
    }
  

    

    const authHeader = `bearer ${this.token}`;

    return new Observable((observer) => {
      axios
        .get(url, {
          headers: {
            Authorization: authHeader,
          },
        })
        .then((response) => {
          console.log("API responsesss:", response.data);
          if (response.data && response.data.length > 0) {
            
            observer.next(response.data);
            observer.complete();
            this.loading = false;
            console.log("Login Successful.");
            
          
            if(this.rfidValue){
              this.setCurrentUser();
            }
            
          } else if(!this.inputs.email && !this.inputs.password)
          {
            alert("Login Unsuccessful. Incorrect RFID value.");
            localStorage.removeItem('currentUser');
            
          }
        })
        .catch((error) => {
          console.log("Error on Service:", error);
          if (error.response && error.response.status === 404) {
            console.log("The requested resource was not found.");
            observer.error("The requested resource was not found.");
          } else {
            observer.error(error);
          }
        })
        .finally(() => {
          console.log("Request finished");
        });
    });
  }

  getUserID(): Promise<any> {
    console.log("Getting User ID");

    // const uname = "chandikan@star.lk";

    const url = `${this.baseurl3}/${this.username}`;
    console.log("Url is",url)

    // console.log('Request URL2222222222222222222222222222222222222222222:', url);
    console.log("Using Tokens for factory code:", this.token);

    // if (!this.token) {
    //     console.error("Token is missing");
    //     return Promise.reject(new Error("Authentication token is missing in Factory"));
    // }

    const authHeader = `bearer ${this.token}`;

    // Return a new Promise
    return new Promise((resolve, reject) => {
      // Wait for 2 seconds before making the API call

      axios
        .get(url, {
          headers: {
            Authorization: authHeader,
          },
        })
        .then((response) => {
          console.log("API response UID:", response.data);
          resolve(response.data); // Resolve the Promise with the response data
        })
        .catch((error) => {
          console.log("Error on Service:", error);
          if (error.response && error.response.status === 404) {
            console.log("The requested resource was not found.");
            reject("The requested resource was not found."); // Reject the Promise
          } else {
            reject(error); // Reject the Promise with the error
          }
        })
        .finally(() => {
          console.log("Request finished");
        });
    });
  }

  updatUID(uid: string): Promise<any> {
    return new Promise((resolve, reject) => {
      try {
        // Retrieve the current user from localStorage or set it to an empty object if not found
        let currentUser = JSON.parse(
          localStorage.getItem("currentUser") || "{}"
        );

        // Update the UID
        currentUser.UID = uid;

        // Save the updated user back to localStorage
        localStorage.setItem("currentUser", JSON.stringify(currentUser));

        // Resolve the promise with the updated user object
        resolve(currentUser);
      } catch (error) {
        // Reject the promise if an error occurs
        reject(error);
      }
    });
  }

  subscribeUserID(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Make the API call immediately
      this.getUserID()
        .then((data) => {
          console.log("datas/////", data);

          this.UID = data[0].nUserID;
          this.RID = data[0].nRoleID;
          console.log("uuuuuuuuuuuuuuuuuuuu", this.UID);

          // let currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
          // currentUser.UID = this.UID;
          // localStorage.setItem('currentUser', JSON.stringify(currentUser));

          resolve();
        })
        .catch((error) => {
          console.error("Error:", error);
          reject(error);
          // alert("Failed to get data: " + error.message);
        });
      // this.updateCurrentUser(); Issue Place
    });
  }


  loadMenus(): void {
    // Subscribe to the observable returned by getMenus() and handle the response
    this.userMenuService.getMenus(this.RID).subscribe({
      next: (data: any[]) => {
        this.menus = data[0];
        console.log('Menus loaded:', this.menus);
        // alert("Menus Loaded")
      },
      error: (err: any) => {
        console.error('Error loading menus:', err);
      }
    });
  }

  postRfid(): Observable<any> {
    
    return new Observable((observer) => {
      // Ensure the token is already set elsewhere in your component or service
      const headers = {
        Authorization: `bearer ${this.token}`, // Attach the token in the header
      };
      console.log("lasti",this.token)
      const body = {
        cLginRFID: this.rfidValue,
        cFtyCd: "SFL",
      };
  
      // Use the provided API URL
      axios
        .post('http://www.smarttagsfl.lk:8080/api/v1/Userinformation/getRoleByRFID', body, { headers })
        .then((res) => {
          observer.next(res.data); // Send the response data to the observer
          observer.complete(); // Ensure observer completes successfully
        })
        .catch((err) => {
          let errorMessage = "Failed to retrieve data using RFID";
          if (err.response && err.response.data && err.response.data.message) {
            errorMessage = err.response.data.message; // Use server message if available
          } else if (err.message) {
            errorMessage = err.message; // Fallback to general error message
          }
          observer.error(errorMessage); // Pass the error to the observer
          console.error(errorMessage);
        });
    });
  }
  
  async subscribepostRfid() {
    await  this.setCurrentUser()
    return this.postRfid().pipe(
      tap((data) => {
        this.RID = data.nRoleID.nRoleID;
        this.UN = data.nRoleID.username;
        this.UID = data.nRoleID.nUserID;
        let currentUser = JSON.parse(
          localStorage.getItem("currentUser") || "{}"
        );
       
        currentUser.RoleID = this.RID;
        currentUser.username = this.UN;
        currentUser.UserID = this.UID;
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
        console.log("RFID lasti:", this.RID);
      }),
      catchError((error) => {
        // Handle error - log the error
        console.error("Error:", error);
        return throwError(error); // Re-throw the error
      })
    ).toPromise(); // Convert the observable to a promise
  }
  
  
  }


  
  



