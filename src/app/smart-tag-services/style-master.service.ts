import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, switchMap } from 'rxjs';
import axios from 'axios'
import { AuthenticationService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { environment } from 'src/environments/environment.prod';
import { Style, StyleMasterBasic } from '../shared/smarttag-models';

@Injectable({
  providedIn: 'root'
})
export class StyleMasterService {
  private baseUrl:string = environment.apiUrl+'/api/v1/MasterStyleInfo';
  public token:string = "";

  private refreshStyleMasterBasicCacheSubject = new BehaviorSubject<void>(undefined);

  constructor(private authenticationService:AuthenticationService,private notification:NotificationService) { }

  assignToken():string{
    let user = this.authenticationService.getCurrentUser();
    this.token = user.token;
    return user.token;
  }

  getStyleMasterBasic():Observable<StyleMasterBasic[]>{
    
    return new Observable(observer =>{
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`
        };

      axios.get(this.baseUrl,{headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        this.notification.openSnackBar('Data Loaded')
      }).catch(err=>{
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }

  getStyleMasterBasicCached(): Observable<StyleMasterBasic[]>{
    return this.refreshStyleMasterBasicCacheSubject.pipe(
      switchMap(() => this.getStyleMasterBasic())
    );
  }

  refreshStyleMasterBasicCache(){
    this.refreshStyleMasterBasicCacheSubject.next();
  }

  getStyleMaster():Observable<Style[]>{
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
    };

    return new Observable(observer =>{
      axios.get(this.baseUrl,{headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        //this.notification.openSnackBar('Data Loaded')
      }).catch(err=>{
        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }

  updateStyleMaster(style:string,nooftags:number,status:number):Observable<any>{ 
    //this.assignToken();

    //console.log(status)//pass
    const headers={
      Authorization:`bearer ${this.token}`
    };

    //console.log(this.token)
    const params={
      style,
      nooftags,
      status
    };

    return new Observable(observer=>{
      //console.log(status)
      axios.put(`${this.baseUrl}/UpdateStyle?style=${style}&nooftags=${nooftags}&status=${status}`,{},{headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        this.notification.openSnackBar('Data updated')
      }).catch(err=>{
        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }
}
