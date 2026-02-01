import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment.prod';
import { AuthenticationService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { Observable } from 'rxjs';
import axios from 'axios';

@Injectable({
  providedIn: 'root'
})
export class UserClaimService {
  private baseUrl:string = environment.apiUrl+'/api/v1/claimDetails';
  private token:string = "";

  constructor(private authenticationService:AuthenticationService,private notification:NotificationService,
    
  ) { }

  assignToken():void{
    let user = this.authenticationService.getCurrentUser();
    this.token = user.token;
  }

  getUserClaims(userId: number, nClaimID: number):Observable<boolean[]>{


    return new Observable(observer =>{
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`
        };
        
      axios.get(`${this.baseUrl}/${userId}/${nClaimID}`,{headers}).then(res=>{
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
