import { Injectable, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import axios from 'axios'
import { AuthenticationService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { environment } from 'src/environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class RfidScanService  {

  constructor(private authenticationService: AuthenticationService, private notification: NotificationService) { 
    this.assignToken();
  }


  private baseUrl:string = environment.apiUrl+'/api/v2/ScanRFID';
  //private baseUrl:string = 'http://localhost:5050/api/v2/ScanRFID';
  public token:string = "";

  

  assignToken(){

    let user = this.authenticationService.getCurrentUser();
    this.token = user.token;
    //console.log(this.token);

}

//GetLine

getLine(terminal: string, username: string):Observable<any>{

  let l = this.authenticationService.getCurrentUser();

  //this.assignToken();
  //window.alert("The token from line service: "+this.token)
  //window.alert("The terminal from line service: "+terminal)
  //window.alert("The username from line service: "+username)

  const headers = {
    Authorization: `bearer ${l.token}`
    };
    

    const params = {
      terminal,
      username
    };

  return new Observable(observer =>{

    axios.get(`${this.baseUrl}/GetLines?terminal=${params.terminal}&username=${params.username}`, {headers} ).then(res=>{
      console.log(res.data)
      observer.next(res.data);
      observer.complete();
      this.notification.openSnackBar('Line get successfull!')

    }).catch(err=>{

      console.log(err.response.data.message)
      observer.error(err);
      this.notification.openSnackBar(err.response.data.message)
      window.alert("Error from line service: "+err.response.data.message)

    })

  })

}

getValidationDate(operation: string):Observable<any>{
  let l = this.authenticationService.getCurrentUser();

  //this.assignToken();

  const headers = {
    Authorization: `bearer ${l.token}`
    };    

    const params = {
      operation,     
    };

  return new Observable(observer =>{

    axios.get(`${this.baseUrl}/ValidateDate?operation=${params.operation}`, {headers} ).then(res=>{
      //console.log(res.data)
      observer.next(res.data);
      observer.complete();
      this.notification.openSnackBar('')

    }).catch(err=>{

      console.log(err.response.data.message)
      observer.error(err);
      this.notification.openSnackBar(err.response.data.message)

    })

  })

}

getOperationsDescription(terminal: string, username: string):Observable<any>{
  let l = this.authenticationService.getCurrentUser();

  //this.assignToken();
  //window.alert("The token from operation service: "+this.token)
  //window.alert("The terminal from operation service: "+terminal)
  //window.alert("The username from operation service: "+username)

  const headers = {
    Authorization: `bearer ${l.token}`
    };
    

    const params = {
      terminal,
      username
      
    };

  return new Observable(observer =>{

    axios.get(`${this.baseUrl}/GetOperation?terminal=${params.terminal}&username=${params.username}`, {headers} ).then(res=>{
      console.log(res.data)
      observer.next(res.data);
      observer.complete();
      this.notification.openSnackBar('')

    }).catch(err=>{

      console.log(err.response.data.message)
      observer.error(err);
      this.notification.openSnackBar(err.response.data.message)
      window.alert("Error from operation service: "+err.response.data.message)

    })
  })

}

getRfidData(rfidNo: string, jobId: any, fty:string, line:any): Observable<any> {
  let l = this.authenticationService.getCurrentUser();
  //this.assignToken();
  const headers = {
    Authorization: `bearer ${l.token}`
    };

    const body = {
      "RFIDNo":rfidNo,
      "JobID": jobId,
      "Fty": fty,
      "LineID": line
    }

  return new Observable<any>(observer => {
    axios.post(`${this.baseUrl}/GetDetails`, body, {headers}) 
      .then(response => {

        
        observer.next(response.data);
        observer.complete();
      })
      .catch(error => {
        observer.error(error);
      });
  });
}


saveRfidBuffer( buffer:any): Observable<any> {
  let l = this.authenticationService.getCurrentUser();
  //console.log("Card bufffer in service: ", buffer)
  //this.assignToken();
  const headers = {
    Authorization: `bearer ${l.token}`
    };

    const body = {
      //Bjson: JSON.stringify(buffer)
      Bjson: buffer
    }
    //console.log("Card bufffer in service: ", buffer)

  return new Observable<any>(observer => {
    axios.post(`${this.baseUrl}/SaveDetails`, buffer, {headers}) 
      .then(response => {

        console.log("This is from service: ", response.data)
        observer.next(response.data);
        observer.complete();
      })
      .catch(error => {
        observer.error(error);
      });
  });
}


}
