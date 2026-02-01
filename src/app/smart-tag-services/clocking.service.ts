import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";
import { environment } from "src/environments/environment.prod";

@Injectable({
  providedIn: "root",
})
export class ClockingService {
  // Base URL for the Clocking API
  private baseUrl: string = environment.apiUrl + "api/v2/Clocking";

  // Token for authentication
  public token: string = "";

  constructor(
    private authenticationService: AuthenticationService,
    private notification: NotificationService
  ) {}

  // Method to assign token from the current user
  public assignToken(): string {
    let user = this.authenticationService.getCurrentUser();
    return user.token;
    // console.log(this.token)
  }

  // Method to get location data
  getLocation(): Observable<any> {
    return new Observable((observer) => {
      // Assign token from current user

      // Set headers for the request
      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      // Send GET request to the GetLineEmplye endpoint
      axios
        .get(`${this.baseUrl}/GetLineEmplye?terminal=444&rfid=12345`, {
          headers,
        })
        .then((res) => {
          // On success, emit the response data and complete the Observable
          observer.next(res.data);
          observer.complete();
          this.notification.openSnackBar("Data Loaded");
        })
        .catch((err) => {
          // On error, emit the error and show a notification
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }

  // Method to post line employee data
  postLineEmployee(terminal: number, rfid: number): Observable<any> {
    return new Observable((observer) => {
      // Assign token from current user

      // Set headers for the request
      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      // Send POST request to the GetLineEmplye endpoint
      axios
        .post(
          `${this.baseUrl}/GetLineEmplye?terminal=${terminal}&rfid=${rfid}`,
          null,
          { headers }
        )
        .then((res) => {
          // On success, emit the response data and complete the Observable
          observer.next(res.data);
          observer.complete();
          // this.notification.openSnackBar(
          //   "Line Employee Information Posted Successfully"
          // );
        })
        .catch((err) => {
          // On error, emit the error and show a notification
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }

  // Method to post latest clocking data
  postLatestClocking(terminal: number, rfid: number): Observable<any> {
    return new Observable((observer) => {
      // Assign token from current user

      // Set headers for the request
      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      // Send POST request to the GetLatstClock endpoint
      axios
        .post(
          `${this.baseUrl}/GetLatstClock?terminal=${terminal}&rfid=${rfid}`,
          null,
          { headers }
        )
        .then((res) => {
          // On success, emit the response data and complete the Observable
          observer.next(res.data);
          observer.complete();
          // this.notification.openSnackBar(
          //   "Latest Clocking Information Updated Successfully"
          // );
          //if res.data is empty array
          //log url
          console.log(`${this.baseUrl}/GetLatstClock?terminal=${terminal}&rfid=${rfid}`);
          if (res.data.length === 0) {
           
            setTimeout(() => {
              this.notification.openSnackBar("No Clocking Information Found");
            }, 1000);
          }
          else {
            
            setTimeout(() => {
             // display notification latest clocking employee name and status
              this.notification.openSnackBar(
                "Latest : " +
                  res.data[0].Emp_Name +
                  " Status: " +
                  res.data[0].Status
              );
            }, 1000);
          }
        })
        .catch((err) => {
          // On error, emit the error and show a notification
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }

  // Method to get latest clocking history
  getLatestNumberOfEmployees(): Observable<any> {
    return new Observable((observer) => {
      // Assign token from current user

      // Set headers for the request
      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      // Send GET request to the GetNumberOfEmployees endpoint
      axios
        .get(`${this.baseUrl}/GetNumberOfEmployees`, { headers })
        .then((res) => {
          // On success, emit the response data and complete the Observable
          observer.next(res.data);
          observer.complete();
          // this.notification.openSnackBar(
          //   "Latest Number of Employees Loaded Successfully"
          // );
        })
        .catch((err) => {
          // On error, emit the error and show a notification
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }

  // Method to post and get latest clocking history
  postAndGetLatestClockingHistory(
    terminal: number,
    rfid: number
  ): Observable<any> {
    return new Observable((observer) => {
      // Assign token from current user


      // Set headers for the request
      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      // Send POST request to the GetClockingdt endpoint
      axios
        .post(
          `${this.baseUrl}/GetClockingdt?terminal=${terminal}&rfid=${rfid}`,
          null,
          { headers }
        )
        .then((res) => {
          // On success, emit the response data and complete the Observable
          observer.next(res.data);
          observer.complete();
          // this.notification.openSnackBar(
          //   "Latest Clocking History Loaded Successfully"
          // );
        })
        .catch((err) => {
          // On error, emit the error and show a notification
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }

  // Method to insert rdif clocking data
  //Post Api to insert Clocking info
  //http://localhost:5050/api/v2/Clocking/InsertClock?terminal=444&rfid=12345

  insertClocking(terminal: number, rfid: string): Observable<any> {
    return new Observable((observer) => {
      // Assign token from current user

      // Check if rfid is valid
      if (!this.isValidRfid(rfid)) {
        this.notification.openSnackBar("Please Enter a Valid RFID");
        observer.error("Invalid RFID");
        return;
      }

      // Set headers for the request
      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      // Send POST request to the InsertClock endpoint
      axios
        .post(
          `${this.baseUrl}/InsertClock?terminal=${terminal}&rfid=${rfid}`,
          null,
          { headers }
        )
        .then((res) => {
          // On success, emit the response data and complete the Observable
          observer.next(res.data);
          observer.complete();
          // this.notification.openSnackBar(
          //   "Clocking Information Inserted Successfully"
          // );

          //log
          console.log(rfid + " from response");
        })
        .catch((err) => {
          // On error, emit the error and show a notification
          observer.error(err);
          //this.notification.openSnackBar(err.response.data.message);
          //clear the input field
          //alert("please scan your RFID card");
          //if there is no record for that rfid
          if (err.response.status === 500) {
            this.notification.openSnackBar(
              "There is no record for this RFID. Please try again."
            );
          } else {
            this.notification.openSnackBar(
              "Error inserting clocking information"
            );
          }
        });
    });
  }

  // Method to validate RFID
  isValidRfid(rfid: string): boolean {
    // Add your validation logic here
    // For example, check if rfid is not empty or null

return rfid !== null && rfid.trim() !== "";  }

    //http://localhost:5050/api/v2/Clocking/ChkTransfer?terminal=446&rfid=00791c8a38
    //output
  //   [
  //     {
  //         "cStatusMsg": "OUTLINE"
  //     }
  // ]

  // Method to check transfer
  checkTransfer(terminal: number, rfid: string): Observable<any> {
    return new Observable((observer) => {
      // Assign token from current user

      // Check if rfid is valid
      // if (!this.isValidRfid(rfid)) {
      //   this.notification.openSnackBar("Please Enter a Valid RFID");
      //   observer.error("Invalid RFID");
      //   return;
      // }

      // Set headers for the request
      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      // Send GET request to the ChkTransfer endpoint
      axios
        .get(`${this.baseUrl}/ChkTransfer?terminal=${terminal}&rfid=${rfid}`, {
          headers,
        })
        .then((res) => {
          // On success, emit the response data and complete the Observable
          observer.next(res.data);
          observer.complete();
           this.notification.openSnackBar("Transfer Checked Successfully");

           //log url in this
            console.log(`${this.baseUrl}/ChkTransfer?terminal=${terminal}&rfid=${rfid}`);
        })
        .catch((err) => {
          // On error, emit the error and show a notification
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }

}
