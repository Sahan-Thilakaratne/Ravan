import { Injectable } from '@angular/core';
import { Observable } from "rxjs";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";
import { environment } from "src/environments/environment.prod";
@Injectable({
  providedIn: 'root'
})
export class LineDetailsService {

  //GET /api/v1/SmartLineOutput/lineOutputData?lineid=1&date=2024-10-31

  //POST /api/v1/SmartLineOutput/lineOutputData

  private baseUrl: string = environment.apiUrl + "api/v1/SmartLineOutput/lineOutputData";

  public token: string = "";


  constructor(
    private authenticationService: AuthenticationService,
    private notification: NotificationService
  ) { }

  assignToken(): string {
    let user = this.authenticationService.getCurrentUser();
    return user.token;
  }

  // Method to get line details

  getLineDetails(lineId: number, date: string): Observable<any> {
    return new Observable((observer) => {
      this.assignToken();

      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      axios
        .get(`${this.baseUrl}?lineid=${lineId}&date=${date}`, {
          headers,
        })
        .then((res) => {
          observer.next(res.data);
          observer.complete();
          //this.notification.openSnackBar("Data Loaded");
          //sucess notification
          this.notification.openSuccessSnackBar("Data Loaded");
          //log get url
          console.log("Get URL: ", `${this.baseUrl}?lineid=${lineId}&date=${date}`);
         
          //log response
          console.log("Response: ", res.data);
        
        })
        .catch((err) => {
          observer.error(err);
          this.notification.openErrorSnackBar(err.response.data.message);
          //log error
          console.log("Error: ", err);
        });

      });

    }

    // Method to post line details

    postLineDetails(data: any): Observable<any> {
      return new Observable((observer) => {
        this.assignToken();
        //log post data
        console.log("Post Data: ", data);


        const headers = {
          Authorization: `bearer ${this.token}`,
        };

        axios
          .post(`${this.baseUrl}`, data, {
            headers,
          })
          .then((res) => {
            observer.next(res.data);
            observer.complete();
            this.notification.openSuccessSnackBar("Data Saved");
          })
          .catch((err) => {
            observer.error(err);
            this.notification.openErrorSnackBar(err.response.data.message);
          });

        });
      }
}
