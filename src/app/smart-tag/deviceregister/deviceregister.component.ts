import { Component, OnInit } from '@angular/core';
import { TInfoService } from 'src/app/smart-tag-services/postterminalinfo.service';
import { Router} from '@angular/router';
import { TokenService } from '../../smart-tag-services/token.service'
import { CookieService } from 'ngx-cookie-service';
import { SharedService } from 'src/app/smart-tag-services/shared.service';
import { Location } from '@angular/common';



@Component({
  selector: 'app-deviceregister',
  templateUrl: './deviceregister.component.html',
  styleUrls: ['./deviceregister.component.css']
})
export class DeviceRegisterComponent implements OnInit {
  profiles: any[] = [];
  locations: any[] = [];
  jobs: any[] = [];
  sections: any[] = [];
  ID: any[] = [];
  NID: any[] = [];
  VID: string;
  myTextboxValue: string = '';
  LoadFactory: string;
  LoadProfile: string;
  LoadSection: string;
  LoadOperation: string;
  FID: string;
  selectedOP: string;
  JID:string;
  LID:string;
  PID:string;

  SF:string;
  SP:string;
  SS:string;
  SJ:string;
  LineChange:string;
  OperationChange:string;
  LC:string;
  OC:string
  empty:string = '';
  FFID = 'SFL';
  myTextboxValues: string = '';

  public token: string = ''



  loadValueToTextbox() {
  
    this.gettid();
    this.NID = this.ID;
    this.SF = ''
    this.SP = ''
    this.SS = ''
    this.SJ = ''
    this.JID = ''
    this.LID = ''
    this.PID = ''
    this.LoadFactory = ''
    this.LoadProfile = ''
    this.LoadSection = ''
    this.LoadOperation = ''
    this.selectedLocation = ''
    this.selectedSection = ''
    this.selectedjob = ''
    this.selectedtprofile = ''
    
  }

  ngOnInit(): void {
    
    this.login();
    window.addEventListener('popstate', (event) => {
      // Prevent the default behavior
      event.preventDefault();
      // Handle the back navigation by navigating to the same page
      this.router.navigateByUrl(this.router.url);
    });
    }
  
  
     // this.setDeviceSerialCookie();
  



  onCheckboxChange(event: any) {
    // You can perform any additional logic here if needed
  }

  filteredJobs: any[];
  sectionCheckboxSelected: boolean = false;
  operationCheckboxSelected: boolean = false;

  selectedFactory: string = 'SFL';
  selectedFactoryLoad: string = '';
  selectedLocation: string = '';
  selectedSection: string = '';
  selectedtprofile: string = '';
  selectedjob: string | null = null;
  terminalID: string = '';
  terminalName: string = '';




  responseTextObject: { id: string } = { id: '' }; // This is your object
  displayText: string = ''; // This is the string property for binding
  
  constructor(
      
    private TInfoService : TInfoService,
    private router: Router,
    private TokenService:TokenService,
    private cookieService: CookieService,
    private SharedService: SharedService,
    private Location: Location
    
  ) {history.pushState(null, '', location.href);
    window.onpopstate = () => {
      history.pushState(null, '', location.href);} }


   

      numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]; // Numbers for the pad
      NCID: string = ''; // Input value
      isNumberPadVisible = false; // Visibility state of the number pad
    
      // Appends the selected number to the input field
      appendNumber(number: number) {
        this.NCID += number.toString(); // Append the number to the existing input value
        this.terminalchange(); // Optional: call terminalchange() to handle changes
      }
    
      // Clears the input field
      clearInput() {
        this.NCID = ''; // Clear the input value
        this.terminalchange(); // Optional: call terminalchange() to handle changes
      }
    
      // Toggles the visibility of the number pad
      toggleNumberPad() {
        this.isNumberPadVisible = !this.isNumberPadVisible;
      }
    
      // Placeholder method for input change
      terminalchanges() {
        console.log('Terminal ID changed:', this.NID);
      }
    
   


  async getjobs(){
    console.log('getjobs method called'); // Check that the method is being called
  
    const token = this.token
    console.log('Token is:', token); // Log the token

    this.TInfoService.getjobs(token,this.token).subscribe(
      response => {
        // Handle success response
        console.log('Response data:', response); // Check the response data
        this.jobs = response; // Assign the response to the jobs array
        console.log('Jobs array:', this.jobs); // Check the jobs array
      },
      error => {
        // Handle error response
        console.error('Error loading jobs:', error);
      }
    );
  }

  // onSelectionChange(event:any){
  
  //   console.log(this.selectedSection,'asfdaf')
  // }

  async getProfile(){
    
  const token = this.token
    

    this.TInfoService.getProfile(token,this.token).subscribe(
      response => {
        // Handle success response
        console.log('Response data:', response); // Check the response data
        this.profiles = response; // Assign the response to the jobs array
        console.log('profiles array:', this.profiles); // Check the jobs array
      },
      error => {
        // Handle error response
        console.error('Error loading jobs:', error);
      }
    );
  }

  async getSection(){
       
    const token = this.token;
      
    this.TInfoService.getSection(token, this.token).subscribe(
        (response: any) => { // Assuming response is an array of objects
          // Map the response to only include cSectionName

        // Log the extracted section names
          this.sections = response; // Assign the extracted section names to the sections array
          console.log(this.sections)
        },
        error => {
          // Handle error response
          console.error('Error loading sections:', error);
        }
    );  
} 

buttonClick() { 
 

  this.FID = this.NCID
    this.subscribeToFtycode(this.FID);
 
  console.log("VID is equvalent to : ",this.VID)
  this.VID = this.FID
  this.selectedtprofile = this.PID;
  this.selectedSection = this.LID;
  this.selectedjob = this.JID;
  this.selectedFactory = this.FFID;
  console.log("Selected Factory:--------- "+this.selectedtprofile)
  this.VID = this.NCID
  this.onFactoryChange();

  this.OC = '';
  this.LC = '';


  setTimeout(() => {
    this.FID = this.NCID
    this.subscribeToFtycode(this.FID);

  console.log("VID is equvalent to : ",this.VID)
  this.VID = this.FID
  this.selectedtprofile = this.PID;
  this.selectedSection = this.LID;
  this.selectedjob = this.JID;
  this.selectedFactory = this.FFID;
  console.log("Selected Factory:--------- "+this.selectedtprofile)
  
  this.onFactoryChange();
    }, 500); 

    console.log("IIIIIIIIIIIIIIIIIIIII",this.NCID)
}

emptyvalue(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (this.selectedFactory === '' || this.selectedtprofile === '' || this.selectedSection === '' || this.selectedjob === '') {
      alert("Please Fill All Fields");
      this.router.navigate(['/device-register']);
      resolve();
    } else {
      resolve();
    }
  });
}

    async gettid(){
      const token = this.token;
        
      this.TInfoService.gettid(token, this.token).subscribe(
        response => {
          // Handle success response
          console.log('Response data:', response); // Check the response data
          this.ID = response[0].NewTerminalID; // Assuming you still want to keep this line for other purposes
          this.VID = response[0].NewTerminalID;
           // Assuming 'response' is the data you want to display. Adjust this if 'response' is an object or array.
          console.log('ID array:', this.VID); // Check the jobs array
        }
      );
    }

  
    async setcookie(){
      const idsString = JSON.stringify(this.VID);
      this.myTextboxValue = idsString;
      let decodedValue = decodeURIComponent(this.myTextboxValue);

      // Trim the quotation marks from the beginning and end of the string
      let trimmedValue = decodedValue.replace(/^"|"$/g, '');
    
      // Calculate the date 100 years into the future
    const now = new Date();
    const hundredYearsLater = new Date(now.getFullYear() + 100, now.getMonth(), now.getDate());

    // Set the cookie with the expiration date
    this.cookieService.set('DEVICE_SERIAL', trimmedValue, { expires: hundredYearsLater });
    
    // error => {
    //   // Handle error response
    //   console.error('Error loading jobs:', error);
    }
         
    
   
  

    async subscribeToFtycode(FID: string): Promise<void> {
        const token = this.token;
        try {
            const data = await this.TInfoService.getFtycode(token, this.token, FID).toPromise();
            console.log('Received data:', data);
    
            this.LoadFactory = data[0].cFtyCD;
            this.LoadProfile = data[0].cProfileName;
            this.LoadSection = data[0].cSectionName;
            this.LoadOperation = data[0].cJobDescription;
            this.JID = data[0].nJobID;
            this.LID = data[0].nLineID;
            this.PID = data[0].nProfileID;
            this.LineChange = data[0].bLineChange;
            this.OperationChange = data[0].bOperationChange;
    
            console.log('Factory:', this.LoadFactory);
            // Handle the received data
        } catch (error) {
            console.error('Received error:', error);
            // Handle the error
        }
    }
    
    

  
  async login() {
    // console.log("jfjfjjdjderferf")
    const username = "pwcteam@star.lk";
    const password = "123456";

    this.TokenService.login(username, password)
      .subscribe(response => {
        // Handle the response here
        console.log(response,'login token');
        //const token = response.token; 
        this.token = response

        this.gettid();
        this.getjobs();
        this.getProfile();
        this.getSection(); 
        // setTimeout(() => {
        //   this.subscribeToFtycode();
        // }, 5000); 
        
       
        
        // Assuming token is returned in the response
        // Now you can handle the token as needed
      }, error => {
        // Handle error
        console.error('Error:', error);
        console.log('There is an Error')
      });
    }
      postTerminalID(): void {
        // if (this.selectedFactory === '' || this.selectedtprofile === '' || this.selectedSection === '' || this.selectedjob === '') {
        //   alert("Please Fill All Fields");
        //   this.router.navigate(['/device-register']);
        // }
        //   else {
        
        const data = {
         
          IP_Address: '',
          TerminalName: this.VID,
          ProfileName: this.selectedtprofile,
          OperationChange: this.operationCheckboxSelected,
          LineChange: this.sectionCheckboxSelected,
          LineID: this.selectedSection,
          JobID: this.selectedjob,
          FactoryCode: this.selectedFactory,
          tokenn: this.token
        };
      
        console.log("Op",this.operationCheckboxSelected,"Sec",this.sectionCheckboxSelected,)
        console.log('Data to be posted:', data);
    
        this.TInfoService.postTerminalInfo(data,this.token).subscribe(
          response => {
            // Handle success response
            this.emptysection();
            console.log('Data Sucessfully Added:', response);
            // this.getjobs("Token is" + this.token)
          
              
           

            // this.router.navigate(['/auth/login']);
            // this.setcookie();
            
          },
          error => {
            // Handle error response
            console.error('Error posting Terminal data:', error);
          }
          
        );
      // }
       
      }

   

      async onFactoryChange(): Promise<string> {
        try {
            await this.SharedService.setFactoryValue(this.selectedFactory);
    
            console.log('Selected factory:', this.selectedFactory);
    
            // Setting values
            this.SF = this.LoadFactory;
            this.SP = this.LoadProfile;
            this.SS = this.LoadSection;
            this.SJ = this.LoadOperation;
            this.LC = this.LineChange;
            this.OC = this.OperationChange;
    
            console.log('Factory Changed to:', this.selectedFactory);
    
            return 'Factory change completed successfully';
        } catch (error: unknown) {
            if (error instanceof Error) {
                // Handle known Error type
                throw new Error('Error changing factory: ' + error.message);
            } else {
                // Handle unexpected error types
                throw new Error('An unknown error occurred during factory change.');
            }
        }
    }
    
    

  
    onSelectionChange(event: any) {
      this.selectedjob = "";
      console.log("onselect callllllll")
      // Assuming `event.value` is the nLineID of the selected section
      const selectedSectionID = event.value;
      // Find the selected section by its ID
      const selectedSection = this.sections.find(section => section.nLineID === selectedSectionID);
      
      if (selectedSection.cSectionName === 'Cutting') {
        // If 'cutting' is selected, filter jobs to show only 'bundling'
        //this.filteredJobs = this.jobs.filter(job => job.cJobDescription === job.cJobDescription[0]);
        this.jobs = [{
          "nJobID": 1,
          "cJobDescription": "Bundling",
          "cFty": "SFL ",
          "bOperationActive": true,
          "bManageSequance": "0"
      }]
   
      // else if(this.JID){this.JID = ""}  
     } else {
        // If another section is selected, show all jobs or apply other logic
       // this.filteredJobs = [...this.jobs]; // Or reset the filter as needed
       console.log(this.filteredJobs + "fgggggggggggggggggg")

       this.getjobs()
       
      }
    }

    terminalchange(){
      this.SF = this.empty;
      this.SP = this.empty;
      this.SS = this.empty;
      this.SJ = this.empty;
      this.LC = this.LineChange;
      this.OC = this.OperationChange;
    }

    async emptysection() {
      return new Promise((resolve, reject) => {
          try {
              if (
                  
                  this.selectedFactory === '' ||
                  this.selectedSection === '' ||
                  this.selectedjob === '' ||
                  this.selectedtprofile === ''
              ) {
                  console.log(this.VID, this.selectedtprofile, this.selectedSection, this.selectedFactory, this.selectedjob);
                  console.log("Profile is", this.selectedtprofile);
                  alert("Please Fill all the fields");
                  this.router.navigate(['/device-register']).then(() => {
                      resolve('Navigated to /device-register');
                  }).catch(err => {
                      reject(err);
                  });
              } else {
                  this.router.navigate(['/auth/login']).then(() => {
                     this.setcookie(); 
                      resolve('Navigated to /auth/login');
                  }).catch(err => {
                      reject(err);
                  });
              }
          } catch (error) {
              reject(error);
          }
      });
  }
}

 
