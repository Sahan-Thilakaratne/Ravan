import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment.prod';
import { AuthenticationService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { Observable } from 'rxjs';
import { MasterJob } from '../shared/smarttag-models';
import axios from 'axios';

@Injectable({
  providedIn: 'root'
})
export class MasterJobService {

  private baseUrl:string = environment.apiUrl+'/api/v1/MasterStyleJobs';
  private token:string = "";

  constructor(private authenticationService:AuthenticationService,private notification:NotificationService) { }

  assignToken():void{
    let user = this.authenticationService.getCurrentUser();
    this.token = user.token;
  }

  getMasterJobsByFactory(cFactCode: string):Observable<MasterJob[]>{

    const params = {
      cFty: cFactCode,
    }

    return new Observable(observer =>{
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`
        };
      axios.get(this.baseUrl,{params,headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        this.notification.openSnackBar('Successfully load the tracking data.')
      }).catch(err=>{
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }
}
