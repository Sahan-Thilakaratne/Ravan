import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import axios from 'axios'
import { AuthenticationService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { environment } from 'src/environments/environment.prod';


@Injectable({
  providedIn: 'root'
})

export class TerminalProfileService {

  private baseUrl:string = environment.apiUrl+'/api/v1/TerminalProfile';
  private token:string = "";
  
  constructor(private authenticationService:AuthenticationService,private notification:NotificationService) { }

    assignToken():void{

        let user = this.authenticationService.getCurrentUser();
        this.token = user.token;
        console.log(this.token);

    }
  
    getProfiles():Observable<[]>{
  
      return new Observable(observer =>{
  
        this.assignToken();

        const headers = {
          Authorization: `bearer ${this.token}`
          };
  
        axios.get(this.baseUrl+"/TerminalProfile",{headers}).then(res=>{
  
          observer.next(res.data);
          observer.complete();
          this.notification.openSnackBar('Data Loaded')
  
        }).catch(err=>{
  
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message)
  
        })
  
      })
    }
}
