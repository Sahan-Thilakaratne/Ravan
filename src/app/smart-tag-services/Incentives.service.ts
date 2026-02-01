import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";
import { environment } from "src/environments/environment.prod";

@Injectable({
  providedIn: "root",
})
export class IncentiveService {
  // Base URL for the Clocking API
  private baseUrl: string = environment.apiUrl + "api/v1/Incentives";

  // Token for authentication
  public token: string = "";

  constructor(
    private authenticationService: AuthenticationService,
    private notification: NotificationService
  ) { }

  // Method to assign token from the current user
  public assignToken(): string {
    let user = this.authenticationService.getCurrentUser();
    return user.token;
    // console.log(this.token)
  }

  private baseUrl4: string = environment.apiUrl + "/api/v1/SmartLines";


  getIncentives(nLineID: number, cFtyCD: string, formattedDate: string): Observable<any> {
    return new Observable((observer) => {
      // Ensure the token is assigned
      this.token = this.assignToken();

      // Set headers for the request
      const headers = {
        Authorization: `bearer ${this.token}`,

      };
      console.log('Token New:', this.token);
      // Define the new API endpoint with query parameters
      // const apiUrl = 'http://www.smarttagsfl.lk:8080/api/v1/Incentives';

      // Construct the URL with query parameters for logging
      const fullUrl = `${this.baseUrl}?nLineID=${encodeURIComponent(nLineID)}&cFtyCD=SFL&dIncentiveDate=${encodeURIComponent(formattedDate)}`;

      // Print the full URL
      console.log("Full URL with query parameters:", fullUrl);


      // const dateObject = new Date(dIncentiveDate);
      // const formattedDate = dateObject.getFullYear() + "-" +
      //                       ("0" + (dateObject.getMonth() + 1)).slice(-2) + "-" +
      //                       ("0" + dateObject.getDate()).slice(-2) + " " +
      //                       "00:00:00";
      //                       console.log("Formatted Date:", dIncentiveDate);

      // Send GET request to the apiUrl endpoint with the query parameters and headers
      //localhost:5050/api/v1/Incentives?nLineID=1&cFtyCD=SFL&dIncentiveDate=2024-06-30

      const currentUserJson = localStorage.getItem("currentUser");

      if (currentUserJson) {
        try {
          const currentUser = JSON.parse(currentUserJson);

          // Ensure currentUser is an object and has the property FactoryCode
          if (currentUser && currentUser.FactoryCode) {
            // this.LID = currentUser.LineID;
          } else {
            console.error("FactoryCode property is missing from the currentUser object.");
          }
        } catch (error) {
          console.error("Failed to parse currentUser JSON:", error);
        }
      } else {
        console.error("No currentUser found in localStorage.");
      }

      // console.log("LID is ----------------", this.LID)

      axios.get(`${fullUrl}`, {
        headers
      }).then((response) => {
        // On success, emit the response data and complete the Observable
        console.log("Response Data:", nLineID);
        observer.next(response.data);
        observer.complete();
        this.notification.openSnackBar("Incentives Data Loaded Successfully");
      })

        .catch((error) => {
          // On error, emit the error and show a notification
          observer.error(error);
          this.notification.openSnackBar("Failed to Load Incentives Data");
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });



    });

  }

  postIncentive(selectedline: number, formattedDate: string, incentiveAmount: number, Proposedvalue: number, Forecastpcsvalue: number): Observable<any> {
    const currentUserJson = localStorage.getItem("currentUser");
    if (!Proposedvalue) {
      Proposedvalue = 0
    }

    if (!selectedline || !formattedDate || !incentiveAmount) {
      alert("Please Enter Amount Value")
    }
    if (currentUserJson) {
      // Parse the JSON string back into an object
      const currentUser = JSON.parse(currentUserJson);

      // Access the FactoryCode value
      this.token = currentUser.token;
    } else {
      // Handle the case when there is no current user
      console.warn("No current user found in localStorage.");

    }

    return new Observable((observer) => {
      this.assignToken(); // Ensure token is assigned before making the request

      const headers = {
        Authorization: `bearer ${this.token}`, // Attach the token in the header
      };

      const body = {
        nLineID: selectedline,
        cFtyCD: "SFL",
        dIncentiveDate: formattedDate,
        nAmount: incentiveAmount,
        nProposedAmount: Proposedvalue,
        nForcastQty: Forecastpcsvalue
      };

      // Ensure URL is wrapped in backticks to inject this.baseUrl
      axios
        .post(`${this.baseUrl}`, body, { headers })

        .then((res) => {
          observer.next(res.data);
          observer.complete(); // Ensure observer completes successfully
          setTimeout(() => {
            this.notification.openSnackBar("RFID Updated Successfully");
          }, 1000);

          console.log("updateEmployeeRfid service");
        })
        .catch((err) => {
          observer.error(err); // Pass the error to the observer
          let errorMessage = "Failed to update RFID";
          if (err.response && err.response.data && err.response.data.message) {
            errorMessage = err.response.data.message; // Use server message if available
          } else if (err.message) {
            errorMessage = err.message; // Fallback to general error message
          }
          this.notification.openSnackBar(errorMessage); // Show error in UI
        });
    });
  }


  getSection(): Observable<any> {
    return new Observable(observer => {

      const currentUserJson = localStorage.getItem("currentUser");

      if (currentUserJson) {
        // Parse the JSON string back into an object
        const currentUser = JSON.parse(currentUserJson);

        // Access the FactoryCode value
        this.token = currentUser.token;
      } else {
        // Handle the case when there is no current user
        console.warn("No current user found in localStorage.");

      }


      const headers = {
        Authorization: `bearer ${this.token}`, // Use the token parameter
        'Content-Type': 'application/json'
      };

      const queryParams = {
        ftycd: 'TOGO'
      };

      const urlWithParams = `${this.baseUrl4}?${new URLSearchParams(queryParams)}`;

      axios.get(urlWithParams, { headers })
        .then(res => {
          observer.next(res.data);
          console.log(res.data)
          observer.complete();
          this.notification.openSnackBar('Data Loaded');
        })
        .catch(err => {
          observer.error(err);
          console.log("error")
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }
}  