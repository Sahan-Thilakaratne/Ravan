import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment.prod';
import { AuthenticationService } from '../core/services/auth.service';
import { Observable } from 'rxjs';
import { MasterLine, MasterLineMSE } from '../shared/smarttag-models';
import axios from 'axios';
import { NotificationService } from '../core/services/notification.service';


@Injectable({
  providedIn: 'root'
})
export class MasterLineService {
  private baseUrl: string = environment.apiUrl +'api/v1/SmartLines';
 
  public token: string = "";

  constructor(private authenticationService: AuthenticationService, private notification: NotificationService) { }

  assignToken(): string {
    let user = this.authenticationService.getCurrentUser();

    return user.token;
  }

  //get Smart_Lines table 
  getMasterLine(fcty:string):Observable<MasterLine[]>{
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
  };

    return new Observable(observer =>{
      axios.get(`${this.baseUrl}/GetLines?FtyCD=${fcty}`,{headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        //this.notification.openSnackBar('Line Data Loaded')
      }).catch(err=>{
        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }

  //get mechanics
  getMechanic():Observable<MasterLineMSE[]>{
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
    };

    return new Observable(observer =>{
      axios.get(`${this.baseUrl}/GetMechanic`,{headers}).then(res=>{
        console.log(res.data)
        observer.next(res.data);
        observer.complete();
        //this.notification.openSnackBar('Mechanic Data Loaded')
      }).catch(err=>{
        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }

  //Get supervisors
  getSupervisor():Observable<MasterLineMSE[]>{
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
    };

    return new Observable(observer =>{
      axios.get(`${this.baseUrl}/GetSuervisors`,{headers}).then(res=>{
        console.log(res.data)
        observer.next(res.data);
        observer.complete();
        
        //this.notification.openSnackBar('load supervisors')
      }).catch(err=>{
        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })

    })
  }

  //get electrician
  getElectrician():Observable<MasterLineMSE>{
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
    };

    return new Observable(observer =>{
      axios.get(`${this.baseUrl}/GetElectcn`,{headers}).then(res=>{  
        observer.next(res.data);
        observer.complete();
        
        //this.notification.openSnackBar('load electrician')
      }).catch(err=>{
        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })

    })
  }

  getPersons(){

    //this.assignToken();
    const headers = {
      Authorization: `bearer ${this.token}`
    };
    return new Observable(observer=>{
      axios.get(`${this.baseUrl}/GetSmsMembers?LineId=0`,{headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        // this.notification.openSnackBar('group sms')

      }).catch(err => {

        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
        console.log("Error");

      })

    })
  }

  updatePersons(nLineID:number){
    //this.assignToken();
    const headers = {
      Authorization: `bearer ${this.token}`
    };
    const params={
      nLineID:nLineID
    }
    return new Observable(observer=>{
      axios.get(`${this.baseUrl}/GetSmsMembers?LineId=${nLineID}`,{headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        // this.notification.openSnackBar('group sms')

      }).catch(err => {

        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
        console.log("Error");

      })

    })
  }

  //get line no from Smart_Lines table
  getLine(nLineID:number):Observable<MasterLine[]>{
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
    };

    const params={
      nLineID:nLineID,
    }

    return new Observable(observer =>{
      axios.get(this.baseUrl,{params,headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        this.notification.openSnackBar('load Line numbers')
      }).catch(err=>{
        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })

    })
  }

  checkExist(lineno:number,fcty:string):Observable<any>{
    //console.log("check..........,line:",lineno,"facty:",fcty)
    const headers = {
      Authorization: `bearer ${this.token}`
    };
    return new Observable(observer=>{
      axios.get(`${this.baseUrl}/CheckLinesByLineID?Line=${lineno}&FtyCD=${fcty}`,{headers}).then(res=>{
        observer.next(res.data);        
        console.log("result:",res.data)
        observer.complete();
        this.notification.openSnackBar('Data checked')
      }).catch(err=>{
        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }

  //input new line 

  inputMasterLine(insertdata:MasterLine[]): Observable<MasterLine[]> {

    //this.assignToken();
    console.log("insert...................",insertdata)
    const headers = {
      Authorization: `bearer ${this.token}`
    };

    return new Observable(observer => {
      axios.post(this.baseUrl+"/UpdateLine",insertdata,{headers}).then(res => {
        observer.next(res.data);
        observer.complete();
        this.notification.openSnackBar('Data inserted')

      }).catch(err => {

        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)

      })

    })
  }

//update line
updateMasterLine(passingdata:MasterLine[]):Observable<MasterLine[]>{
  //this.assignToken();
  console.log("serviceeeeeee",passingdata) 
    const headers = {
      Authorization: `bearer ${this.token}`
    };

    return new Observable(observer => {
      axios.post(this.baseUrl+"/UpdateLine",passingdata,{headers}).then(res => {
        console.log("gotttttt")
        observer.next(res.data);
        observer.complete();
        this.notification.openSnackBar('Data updated')

      }).catch(err => {

        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)

      })

    })
}
}
