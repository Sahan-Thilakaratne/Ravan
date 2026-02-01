import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import axios from 'axios'
import { AuthenticationService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { environment } from 'src/environments/environment.prod';
import { Bundle } from '../shared/smarttag-models';

@Injectable({
  providedIn: 'root'
})
export class BundleTrackingService {

  private baseUrl:string = environment.apiUrl+'/api/v1/BundleTracking';
  private token:string = "";

  constructor(private authenticationService:AuthenticationService,private notification:NotificationService) { }

  assignToken():void{
    let user = this.authenticationService.getCurrentUser();
    this.token = user.token;
  }

  getBundleTrackingByStyle(nStyleCode: number):Observable<Bundle[]>{

    const params = {
      nstylecode: nStyleCode,
    }

    return new Observable(observer =>{
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`
        };
      axios.get(this.baseUrl,{params,headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        if(res.data.length>0){
          this.notification.openSnackBar('Successfully load the tracking data.');
        }
        else{
          this.notification.openSnackBar('No data available.')
        }
        
      }).catch(err=>{
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }

  updateScanDate(selectedBundels:any):Observable<any>{

    const data = selectedBundels;
    return new Observable(observer =>{
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`
        };
      axios.put(this.baseUrl+'/updateScanDate',data,{headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        this.notification.openSnackBar('Scan date successfully updated.')
      }).catch(err=>{
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }
}
