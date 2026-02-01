import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import axios from 'axios';
import { NotificationService } from '../core/services/notification.service';
import { environment } from 'src/environments/environment.prod';
import { ajax } from 'rxjs/ajax';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TInfoService {
  private baseUrl: string = environment.apiUrl+"/api/v1/TerminalInfor";
  private baseUrl2: string = environment.apiUrl+"/api/v1/MasterStyleJobs";
  private baseUrl3: string = environment.apiUrl+"/api/v1/TerminalProfile";
  private baseUrl4: string = environment.apiUrl+"/api/v1/SmartLines";
  private baseUrl5: string = environment.apiUrl+"/api/v2/Clocking";
  private baseUrl6: string = environment.apiUrl+"/api/v1/TerminalInfor/NewTerminalID";
  private baseurl7: string = environment.apiUrl + 'api/v1/TerminalInfor';
  tokenn: any;
  FID: string;
  constructor(private notification:NotificationService) { }

  postTerminalInfo(terminalInfo: any, token:string): Observable<any> {
    console.log(token,'get jobs')
    const data = {

      IP_Address: '',
      TerminalName: terminalInfo.TerminalName,
      ProfileName: terminalInfo.ProfileName,
      OperationChange: terminalInfo.OperationChange,
      LineChange: terminalInfo.LineChange,
      LineID: terminalInfo.LineID,
      JobID: terminalInfo.JobID,
      cFtyCd: terminalInfo.FactoryCode, 
    };

    console.log('Data:', data); // Debugging log  

    if (!terminalInfo.FactoryCode) {
      terminalInfo.FactoryCode = 'defaultFactoryCode'; // Set default value
    }

    this.tokenn = terminalInfo.tokenn;
    console.log("NTIS"+terminalInfo.token)
 
    return new Observable(observer => {
      const headers = {
        Authorization: `bearer ${token}`
        
      };
     
      axios.post(`${this.baseUrl}`, data, { headers })
        .then(res => {
          observer.next(res.data);
          console.log("Requ",data)
          observer.complete();
          // this.notification.openSnackBar('Terminal Information Posted Successfully');
        })
        .catch(err => {
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }

  getjobs(terminalInfo: any,token:string): Observable<any> {
    console.log('get jobs')
    return new Observable(observer => {
      const headers = {
        // Use the stored tokenn
        Authorization: `bearer ${token}`
      };

      axios.get(`${this.baseUrl2}`, { headers })
        .then(res => {
          observer.next(res.data);
          observer.complete();
          this.notification.openSnackBar('Data Loaded');
        })
        .catch(err => {
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });

        
    });
  }

  getProfile(terminalInfo: any,token:string): Observable<any> {
    return new Observable(observer => {
    
      const headers = {
        Authorization: `bearer ${token}`
      };

      axios.get(`${this.baseUrl3}`, { headers })
        .then(res => {
          observer.next(res.data);
        
          observer.complete();
          this.notification.openSnackBar('Data Loaded');
        })
        .catch(err => {
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }

  getSection(terminalInfo: any, token: string): Observable<any> {
    return new Observable(observer => {
  
      const headers = {
        Authorization: `bearer ${token}`, // Use the token parameter
        'Content-Type': 'application/json'
      };
  
      const queryParams = {
        ftycd: 'TOGO'
      };
  
      const urlWithParams = `${this.baseUrl4}?${new URLSearchParams(queryParams)}`;
  
      axios.get(urlWithParams, { headers })
        .then(res => {
          observer.next(res.data);
          console.log(res.data)
          observer.complete();
          this.notification.openSnackBar('Data Loaded');
        })
        .catch(err => {
          observer.error(err);
          console.log("error")
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }

  gettid(terminalInfo: any,token:string): Observable<any> {
    console.log('get factory')
    return new Observable(observer => {
      const headers = {
        // Use the stored tokenn
        Authorization: `bearer ${token}`
      };

      axios.get(`${this.baseUrl6}`, { headers })
        .then(res => {
          observer.next(res.data);
          observer.complete();
          this.notification.openSnackBar('Data Loaded');
        })
        .catch(err => {
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });

        
    });
  }

  getLoginEmployee(rfid: string): Observable<any> {
    const url = `${this.baseUrl5}/GetLoginEmployee?rfid=${rfid}`;
    console.log('Request URL:', url); // Debugging log
    console.log('Using Tokens:', this.tokenn); // Debugging log

    return new Observable(observer => {
      axios.get(url, {
        headers: {
          'Authorization': `bearer ${this.tokenn}`
        }
      })
      .then(response => {
        console.log('API response:', response.data); // Debugging log
        if (response.data && response.data.length > 0 && response.data[0].cLginRFID) {
          observer.next(response.data[0].cLginRFID);
          observer.complete();
        } else {
          observer.error('Unexpected response format');
        }
        
      })
      .catch(error => {
        console.error('Error on Service:', error); // Improved error logging
        observer.error(error);
      });
    });
  }

  getFtycode(terminalInfo: any,token:string,FID:string): Observable<any> {
    console.log("Getting Factory Code");

    const deviceSerial = FID
    const url = `${this.baseurl7}/${deviceSerial}`;
    console.log('Request URL:', url);
    console.log('Using Tokens for factory code:', token);

    if (!this.tokenn) {
        console.error("Token is missing");
        
    }

    const authHeader = `bearer ${token}`;

    return ajax({
      url: url,
      method: 'GET',
      headers: {
        'Authorization': authHeader
      },
    }).pipe(
      map(response => {
        console.log('API response:', response.response);
        return response.response; // Directly return the response data
      }),
      catchError(error => {
        console.error('Error on Service:', error);
        if (error.status === 404) {
          console.error('The requested resource was not found.');
          // Handle 404 specifically
          return of('The requested resource was not found.');
        } else {
          // Handle other errors
          return of(`Error: ${error.message}`);
        }
      })
    );
  
}

getLocation(deviceSerial: string): Observable<any> {
  return new Observable((observer) => {
    // Assign token from current user

    // Set headers for the request
    const headers = {
      Authorization: `bearer ${this.tokenn}`,
    };

    // Send GET request to the GetLineEmplye endpoint
    axios.get(`${this.baseUrl}/${deviceSerial}`, {
      headers: headers
    })
      .then((res) => {
        // On success, emit the response data and complete the Observable
        observer.next(res.data);
        observer.complete();
        this.notification.openSnackBar("Data Loaded");
      })
      .catch((err) => {
        // On error, emit the error and show a notification
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message);
      });
  });
}
}




