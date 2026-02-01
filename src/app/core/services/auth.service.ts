import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { delay, map } from 'rxjs/operators';
import * as jwt_decode from 'jwt-decode';
import axios, { AxiosRequestConfig } from 'axios';

import { Router } from '@angular/router';



import { environment } from 'src/environments/environment.prod';
import { of, EMPTY, Observable } from 'rxjs';
import { LoggedInfo, ROUTE_ACTION } from 'src/app/shared/smarttag-models';
import { CookieService } from 'ngx-cookie-service';
import { parse } from 'path';

@Injectable({
    providedIn: 'root'
})
export class AuthenticationService {

    constructor(private http: HttpClient,
        @Inject('LOCALSTORAGE') private localStorage: Storage,private cookieService: CookieService, private router: Router) {
    }


    login(email: string, password: string):Observable<any>{

        let data={username:email, password: password}
        //console.log(data)
       
     
        return this.http.post(environment.apiUrl+"api/v1/login", data);
    }



  /*   posting(email: string, password: string):boolean{
        
        let tkn=this.http.post(`https://www.stargarments.lk:8443/api/v1/login`, {email,password});
        if (tkn){
            return true
        }
        else
        return false
    } */

    logout(): void {
        // clear token remove user from local storage to log user out
        this.localStorage.removeItem('currentUser');
    }

    getCurrentUser(): any {
        //const now = new Date();
    
        
        //const itemString = this.localStorage.getItem('TimeLeft');
    
        /*if (!itemString) {
            
            this.router.navigate(['/auth/login']);
        } else {
            
            const expirationTime = JSON.parse(itemString);
    
            if (now.getTime() > expirationTime) {
                
                this.localStorage.removeItem('TimeLeft');
                this.router.navigate(['/auth/login']);
            } else {*/
                
                const cu = this.localStorage.getItem('currentUser');

           

    
                if (cu === null) {
                    return null;
                } else {
                    return JSON.parse(cu);
                }
            
        
    }

    setOffStandardUser(user:LoggedInfo):void{
        let userOBj = user;
        user.isUserLoggedIn = true;
        user.routeActionStatus = ROUTE_ACTION.NO_ACTION
        this.localStorage.setItem('off-standard-user',JSON.stringify(userOBj));

        
    }

    setRouteAction(action:string):void{
    
            let userOBj:LoggedInfo = this.getOffStandardUser();

            if("PENDING"===action){
                userOBj.routeActionStatus = ROUTE_ACTION.GO_TO_PENDING
            }
            else if("REQUESTS"===action){
                userOBj.routeActionStatus = ROUTE_ACTION.GO_TO_REQUESTS
            }

            this.localStorage.setItem('off-standard-user',JSON.stringify(userOBj));
    }

    getCurrentRouteAction():string{
        return this.getOffStandardUser().routeActionStatus;
    }

    getTerminalId():string{
        let cookieValue:string = this.cookieService.get('DEVICE_SERIAL');

        return cookieValue;
        
    }

    shutDownOffStandUser(){
        let user:LoggedInfo = this.getOffStandardUser();
        user.isUserLoggedIn = false;
        this.localStorage.setItem('off-standard-user',JSON.stringify(user));
    }

    getOffStandardUser():(LoggedInfo){

        let user =this.localStorage.getItem('off-standard-user') ;

        if(user){
            return JSON.parse(user);
        }
        
        return {"EmployeeEPF":"","UserRole":"","cFirstName":"","cLastName":"","cLevel":"","nUserID":-1,"isUserLoggedIn":false,"JobLeader":"","LineID":-1,
            "routeActionStatus":""
        };
        
    }

    clearOffStandardUser(){
        this.localStorage.removeItem('off-standard-user')
    }

    passwordResetRequest(email: string) {
        return of(true).pipe(delay(1000));
    }



    changePassword(email: string, currentPwd: string, newPwd: string) {    
        const user = this.getCurrentUser();

        const baseUrl= environment.apiUrl+'/api/v1/users'

        const token = user.token;
        // console.log(token)
        const config: AxiosRequestConfig = {
        headers: {
            Authorization: `bearer ${token}`
        }
        };

        axios.put(baseUrl, {username:email,password:newPwd}, config)
        .then(response => console.log(response))
        .catch(err => console.log(err))

        return true
   }






    passwordReset(email: string, token: string, password: string, confirmPassword: string): any {
        return of(true).pipe(delay(1000));
    }


    checkScanPaySheetLogin(terminalID: any, userID: string): Observable<any>{
        
        let l = this.getCurrentUser();

        const headers = {
            Authorization: `bearer ${l.token}`
        };
        const body = {
            terminalID: parseInt(terminalID, 10),
            userID: parseInt(userID, 10)       
        }      
        return new Observable(observer => {
            axios.post(`${environment.apiUrl}/api/v1/claimDetails/checkLogin`, body, {headers})
            .then(response => {
                
                observer.next(response.data);
                observer.complete();
            })
            .catch(error => {
                observer.error(error);
            })
        })

    }
}
