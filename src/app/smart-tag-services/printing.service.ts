import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import axios from 'axios'
import { AuthenticationService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { environment } from 'src/environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class PrintingService {

  constructor(private authenticationService: AuthenticationService, private notification: NotificationService) { 
    this.assignToken();
   }


   private baseUrl:string = environment.apiUrl+'/api/v1/RFIDPrint';
  //private baseUrl:string = 'http://localhost:5050/api/v2/ScanRFID';
  public token:string = "";

  assignToken(){

    let user = this.authenticationService.getCurrentUser();
    this.token = user.token;
    console.log(this.token);

}

//Get Cut numbers

getCuts(year:string, fty: string):Observable<any>{
  const headers = {
    Authorization: `bearer ${this.token}`
    };

    const body = {
      "Year":  year,
      "Fty": fty
    }

    return new Observable<any>(observer => {
      axios.post(`${this.baseUrl}/CutNumbers`, body, {headers})
        .then(response => {
          console.log("This is from service: ", response.data)
          observer.next(response.data);
          observer.complete();
        })
        .catch(error => {
          observer.error(error);
        })
    })
}


//Get Lay numbers

getLays(json:any):Observable<any>{

  const headers = {
    Authorization: `bearer ${this.token}`
    };

    return new Observable<any>(observer => {
      axios.post(`${this.baseUrl}/Details`, json, {headers})
        .then(response => {
          console.log("This is from service: ", response.data)
          observer.next(response.data);
          observer.complete();
        })
        .catch(error => {
          observer.error(error);
        })
    })
}

//Get Bundle numbers

getBundles(json:any):Observable<any>{

  const headers = {
    Authorization: `bearer ${this.token}`
    };

    return new Observable<any>(observer => {
      axios.post(`${this.baseUrl}/Details`, json, {headers})
        .then(response => {
          console.log("This is from service: ", response.data)
          observer.next(response.data);
          observer.complete();
        })
        .catch(error => {
          observer.error(error);
        })
    })
}



//Get print labels
getPrintLabels(json:any):Observable<any>{
  const headers = {
    Authorization: `bearer ${this.token}`
    };

    

    return new Observable<any>(observer => {
      axios.post(`${this.baseUrl}/Details`, json, {headers})
        .then(response => {
          console.log("This is from service: ", response.data)
          observer.next(response.data);
          observer.complete();
        })
        .catch(error => {
          observer.error(error);
        })
    })
}


}
