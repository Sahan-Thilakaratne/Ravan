import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";
import { environment } from "src/environments/environment.prod";

@Injectable({
  providedIn: "root",
})
export class EmpRfidAssignmentService {
  // Base URL for the Clocking API
  private baseUrl: string = environment.apiUrl + "api/v2/Clocking/GetEmployee";
  private baseUrl2: string = environment.apiUrl + "api/v2/Clocking";
  private baseUrl3: string = environment.apiUrl + "api/v2/Clocking/GetEpfEmployee";

  // Token for authentication
  public token: string = "";

  constructor(
    private authenticationService: AuthenticationService,
    private notification: NotificationService
  ) {}

  // Method to assign token from the current user
  assignToken(): string {
    let user = this.authenticationService.getCurrentUser();
    return user.token;
    // console.log(this.token)
  }

  // Method to get location data
  getEmployee(): Observable<any> {
    return new Observable((observer) => {
      // Assign token from current user
      this.assignToken();

      // Set headers for the request
      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      // Send GET request to the GetLineEmplye endpoint
      axios
        .get(`${this.baseUrl}`, {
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

  // Method to update an employee's RFID card number
  //http://localhost:5050/api/v2/Clocking/UpdateEmployee?epf=2955&rfid=1234

  updateEmployeeRfid(epf: string, rfid: string): Observable<any> {
    return new Observable((observer) => {
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      //log url
      console.log(`${this.baseUrl2}/UpdateEmployee?epf=${epf}&rfid=${rfid}`);
  
      axios.post(`${this.baseUrl2}/UpdateEmployee?epf=${epf}&rfid=${rfid}`,{}, { headers })
        .then((res) => {
          observer.next(res.data);
          observer.complete();
          setTimeout(() => {
            this.notification.openSnackBar("RFID Updated Successfully");
          }, 1000);
          
          console.log("updateEmployeeRfid service");
        })
        .catch((err) => {
          observer.error(err);
          let errorMessage = "Failed to update RFID";
          if (err.response && err.response.data && err.response.data.message) {
            errorMessage = err.response.data.message;
          } else if (err.message) {
            errorMessage = err.message;
          }
          this.notification.openSnackBar(errorMessage);
          // console.log("HIIIIIIIII"+`${this.baseUrl2}/UpdateEmployee?epf=${epf}&rfid=${rfid}`)
        });
    });
  }

  // get http://localhost:5050/api/v2/Clocking/CheckEmployee?epf=29556
  // check if rfid is already assigned to an employee
  //"cStatus": 0 - available, 1 - not available,


//Chk rFid Already Assign or Not
//Check Already have RFID in DB
  checkEmployee(rfid: string): Observable<any> {
    return new Observable((observer) => {
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      axios
        .get(`${this.baseUrl2}/CheckEmployee?rFid=${rfid}`,{headers})
        .then((res) => {
          observer.next(res.data);
          observer.complete();
          console.log("checkEmployee service");
          console.log(res.data);
          
        })
        .catch((err) => {
          observer.error(err);
          let errorMessage = "Failed to check employee";
          if (err.response && err.response.data && err.response.data.message) {
            errorMessage = err.response.data.message;
          } else if (err.message) {
            errorMessage = err.message;
          }
          this.notification.openSnackBar(errorMessage);
          // console.log("HIIIIIIIII"+`${this.baseUrl2}/CheckEmployee?epf=${rfid}`)
        });

      });
}

//http://localhost:5050/api/v2/Clocking/GetEpfEmployee?epf=121&fty=SFL
//Get Employee Details by EPF
  getEmployeeByEPF(epf: string,fty: string): Observable<any> {
    return new Observable((observer) => {
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      axios
        .get(`${this.baseUrl3}?epf=${epf}&fty=${fty}`,{headers})
        .then((res) => {
          observer.next(res.data);
          observer.complete();
          console.log("getEmployeeByEPF service");
          console.log(res.data);
          
        })
        .catch((err) => {
          observer.error(err);

          let errorMessage = "Failed to get employee by EPF";

          this.notification.openSnackBar(err.response.data.message);
          
        });

      });

  }

  // Method to check if an RFID card is valid using the provided API
checkValidCard(rfid: string): Observable<any> {
  return new Observable((observer) => {
    this.assignToken(); // Ensure the token is assigned
    const headers = {
      Authorization: `bearer ${this.token}`,
      'Content-Type': 'application/json', // Specify the content type
    };

    // Prepare the body of the request
    const body = {
      RfidNumber: rfid,
    };

    // Send POST request to the specified API with the RFID in the body
    axios.post(environment.apiUrl+'/api/v1/cutbundle/checkvalidcard', body, { headers })
      .then((res) => {
        // On success, emit the response data and complete the Observable
        observer.next(res.data);
        observer.complete();
        this.notification.openSnackBar("RFID validation successful");
      })
      .catch((err) => {
        // On error, emit the error and show a notification
        observer.error(err);
        let errorMessage = "Failed to validate RFID";

          if (err.response && err.response.data && err.response.data.message) {
            errorMessage = err.response.data.message;
          } else if (err.message) {
            errorMessage = err.message;
          }
          this.notification.openSnackBar(errorMessage);
          //console.log("HIIIIIIIII"+`${this.baseUrl2}/GetEpfEmployee?epf=${epf}&fty=${fty}`)
        });

      });

  }

  //http://www.smarttagsfl.lk:8080/api/v2/Clocking/GetPrintEmployee

  // Method to get print employee data

  getPrintEmployee(): Observable<any> {
    return new Observable((observer) => {
      // Assign token from current user
      this.assignToken();

      // Set headers for the request
      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      // Send GET request to the GetLineEmplye endpoint
      axios
        .get(`${this.baseUrl2}/GetPrintEmployee`, {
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

}
