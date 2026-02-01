import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UntypedFormControl, Validators, UntypedFormGroup } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import * as moment from 'moment';
import { TInfoService } from 'src/app/smart-tag-services/postterminalinfo.service';
import { TokenService } from 'src/app/smart-tag-services/token.service'
import { environment } from 'src/environments/environment.prod';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import axios from 'axios';
import { SharedService } from 'src/app/smart-tag-services/shared.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-terminal-information',
  templateUrl: './terminal-information.component.html',
  styleUrls: ['./terminal-information.component.css']
})
export class TerminalInformationComponent implements OnInit {
  loginForm!: UntypedFormGroup;
  loading!: boolean;

  private baseUrl: string = environment.apiUrl + 'api/v2/Clocking';
  private baseurl2: string = environment.apiUrl + 'api/v1/TerminalInfor';
  private receivedData: any; 
  private LID: any;
  private PID: any;
  asset: string | null = null;
  currentUser: any;
  public tokens: string | null = null;
  factoryCode: string = '';
  lid: string = '';
  pid: string = '';
  jid: string = '';
  ip: string = '';
  Jobvalue: string = '';
  Profilevalue: string = '';
  Sectionvalue: string = '';
  OperationChange: string = '';
  LineChange: string = '';
  constructor( private authenticationService: AuthenticationService,
    private notification: NotificationService) {  }

  ngOnInit(): void {
    this.assignToken();
    this.getCurrentUser();
  }
  

  buttonClicked() {

    setTimeout(() => {
      this.subscribeToFtycode();
    }, 3000);
  }

  public assignToken(){
    const currentUserJson = localStorage.getItem('currentUser');
    if (currentUserJson) {
        const currentUser = JSON.parse(currentUserJson);
        const tokens = currentUser.token;
        console.log('Tokence:', tokens);
        // You can now use the token value as needed
    } else {
        console.error('currentUser not found in local storage.');
    }
  }

  getCookieValue(name: string): string | null {
    const nameLenPlus = (name.length + 1);
    return document.cookie.split(';').map(c => c.trim()).filter(cookie => {
        return cookie.substring(0, nameLenPlus) === `${name}=`;
    }).map(cookie => {
        return decodeURIComponent(cookie.substring(nameLenPlus));
    })[0] || null;
}

  async getFtycode(): Promise <any> {
  console.log("Getting Factory Code");

  const deviceSerial = this.getCookieValue("DEVICE_SERIAL");
  console.log("DS:  " + deviceSerial);

  const url = `${this.baseurl2}/${deviceSerial}`;
  console.log('Request URL:', url);
  console.log('Using Tokens for factory code:', this.tokens);

  if (!this.tokens) {
      console.error("Token is missing");
      throw new Error("Authentication token is missing in Factory");
  }

  const authHeader = `bearer ${this.tokens}`;

  try {
      const response = await axios.get(url, {
          headers: {
              'Authorization': authHeader
          }
      });
      console.log('API response:', response.data);
      return response.data; // Return the response data
  } catch (error) {
     
  } finally {
      console.log("Request finished");
  }
}

subscribeToFtycode(): void {
    this.getFtycode()
    .then((data) => {
        console.log("Received datas:", data);
        if (data[0].hasOwnProperty('cFtyCD') && data[0].cFtyCD.trim() !== '') {
            this.receivedData = data[0].cFtyCD; // Accessing cFtyCD from the first object
            console.log("Factory Codei:", this.receivedData);
            console.log("LID: "+data[0].nLineID);
            this.LID = data[0].nLineID;
            this.pid =  data[0].nProfileID;
            this.jid = data[0].nJobID;
            
        } else {
            console.log("Factory Code is empty or not present.");
            // Handle the case where cFtyCD is empty or not present
            // For example, set receivedData to a default value or display a message
       
            let currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            currentUser.FactoryCode = 'SFL';
            // Store the updated object back into localStorage
            localStorage.setItem('currentUser', JSON.stringify(currentUser));

      
        }
        
    })
    .catch((error) => {
        console.error("Error:", error);
        // alert("Failed to get data: " + error.message); // Provide feedback in case of error
    });
}

getCurrentUser(): void {
  const userString = localStorage.getItem('currentUser');
  if (userString) {
    this.currentUser = JSON.parse(userString);
    console.log(this.currentUser);
    this.factoryCode = this.currentUser.FactoryCode; // Update the property
    this.asset = this.currentUser.asset;
    this.lid = this.currentUser.LineID;
   this.OperationChange = this.currentUser.OperationChange;
   this.LineChange = this.currentUser.LineChange;
   this.pid =  this.currentUser.ProfileID;
   this.jid = this.currentUser.JID;

   this.Jobvalue = this.currentUser.Job;
   this.Profilevalue = this.currentUser.profile 
   this.Sectionvalue = this.currentUser.section;
   this.ip = this.currentUser.IP;
   if(!this.ip){
    this.ip = "No Value Returning from API";
   }
    console.log('Factory Code:', this.factoryCode);
  } else {
    console.log('No current user found in local storage.');
    this.factoryCode = ''; // Reset or clear the factoryCode if no user is found
  }
}

}
