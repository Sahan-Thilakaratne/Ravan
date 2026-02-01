import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "src/environments/environment.prod";
import { OffStandardLogin, SMSBODY } from "../shared/smarttag-models";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";

@Injectable({
  providedIn: "root",
})
export class OffStandardService {
  private baseUrl: string = environment.apiUrl + "api/v1/offstandards";
  public token: string = "";
  public headers: any = {
    Authorization: `bearer ${this.token}`,
  };

  constructor(
    private authenticationService: AuthenticationService,
    private notification: NotificationService
  ) {}

  public assignToken() {
    let user = this.authenticationService.getCurrentUser();
    this.token = user.token;
    this.headers = {
      Authorization: `bearer ${this.token}`,
    };
  }

  monitorOffStandards(FactoryCd: string): Observable<any> {
    return new Observable((observer) => {
      axios
        .post(
          this.baseUrl + "/monitoroffstandard",
          { FactoryCd },
          { headers: this.headers }
        )
        .then((res) => {
          observer.next(res.data);
          observer.complete();
        })
        .catch((err) => {
          observer.error(err);
        });
    });
  }

  updateOffStandards(
    UserID: number,
    JobTranID: number,
    TranType: string
  ): Observable<any> {
    return new Observable((observer) => {
      axios
        .put(
          this.baseUrl + "/updateoffstandard",
          { UserID, JobTranID, TranType },
          { headers: this.headers }
        )
        .then((res) => {
          observer.next(res.data);
          observer.complete();
        })
        .catch((err) => {
          observer.error(err.response.data.message);
        });
    });
  }

  pendingOffStandards(
    UserID: number,
    FactoryCd: string,
    cUserRole: string
  ): Observable<any> {
    return new Observable((observer) => {
      axios
        .post(
          this.baseUrl + "/pendingoffstandard",
          { UserID, FactoryCd, cUserRole },
          { headers: this.headers }
        )
        .then((res) => {
          observer.next(res.data);
          observer.complete();
        })
        .catch((err) => {
          observer.error(err);
        });
    });
  }

  displayOffStandardRequestOptions(nUserID: number): Observable<any> {
    return new Observable((observer) => {
      axios
        .post(this.baseUrl + "/displayoffstandards", nUserID, {
          headers: this.headers,
        })
        .then((res) => {
          observer.next(res.data);
          observer.complete();
        })
        .catch((err) => {
          observer.error(err);
        });
    });
  }

  getUsersPendingOffStandards(nUserID: number): Observable<any> {
    return new Observable((observer) => {
      axios
        .post(
          this.baseUrl + "/getmypendingoffstand",
          { nUserID },
          {
            headers: this.headers,
          }
        )
        .then((res) => {
          observer.next(res.data);
          observer.complete();
        })
        .catch((err) => {
          observer.error(err);
        });
    });
  }

  addNewOffStandard(
    OffStandardID: number,
    FactoryCd: string,
    UserID: number,
    TerminalName: string
  ) {
    return new Observable((observer) => {
      axios
        .post(
          this.baseUrl + "/addnewoffstandard",
          { OffStandardID, FactoryCd, UserID, TerminalName },
          { headers: this.headers }
        )
        .then((res) => {
          observer.next(res.data);
          observer.complete();
        })
        .catch((err) => {
          observer.error(err.response.data.message);
        });
    });
  }

  sendMessage(messages: SMSBODY[]) {
    const body = {
      messages: messages,
    };

    return new Observable((observer) => {
      axios
        .post(this.baseUrl + "/sendmessages", body, { headers: this.headers })
        .then((res) => {
          observer.next(res.data[0]);
          observer.complete();
        })
        .catch((err) => {
          if (err?.code === "ERR_NETWORK") {
            this.notification.openErrorSnackBar("Connection Error");
          } else {
            observer.error(err);
          }
        });
    });
  }

  postOffStandardLogin(loginData: OffStandardLogin): Observable<any> {
    return new Observable((observer) => {
      axios
        .post(this.baseUrl + "/uservalidate", loginData, {
          headers: this.headers,
        })
        .then((res) => {
          observer.next(res.data[0]);
          observer.complete();
        })
        .catch((err) => {
          if (err?.code === "ERR_NETWORK") {
            this.notification.openErrorSnackBar("Connection Error");
          } else {
            observer.error(err);
          }
        });
    });
  }

  getPendingLeaderOffStandard(
    UserID: number,
    FactoryCd: string
  ): Observable<any> {
    return new Observable((observer) => {
      axios
        .post(
          this.baseUrl + "/leaderpendingoffstandard",
          { UserID, FactoryCd },
          { headers: this.headers }
        )
        .then((res) => {
          observer.next(res.data);
          observer.complete();
        })
        .catch((err) => {
          if (err?.code === "ERR_NETWORK") {
            this.notification.openErrorSnackBar("Connection Error");
          } else {
            observer.error(err);
          }
        });
    });
  }

  getAvailableUsersForTransfer(
    UserID: number,
    FactoryCd: string
  ): Observable<any> {
    return new Observable((observer) => {
      axios
        .post(
          this.baseUrl + "/jobuseroffstandard",
          { UserID, FactoryCd },
          { headers: this.headers }
        )
        .then((res) => {
          observer.next(res.data);
          observer.complete();
        })
        .catch((err) => {
          if (err?.code === "ERR_NETWORK") {
            this.notification.openErrorSnackBar("Connection Error");
          } else {
            observer.error(err);
          }
        });
    });
  }

  loginUsingRFID(rfid: string): Observable<any> {
    const url = `${environment.apiUrl}api/v2/Clocking/GetLoginEmployee?rfid=${rfid}`;
    
    const authHeader = `bearer ${this.token}`;

    return new Observable((observer) => {

      axios
        .get(url, {
          headers: {
            Authorization: authHeader,
          },
        })
        .then((response) => {
         
          if(response.data.length===0){
            throw Error('Invalid Rfid')
          }

            observer.next(response.data[0]);
            observer.complete();
          
        })
        .catch((error) => {
          if (error.response && error.response.status === 404) {
            this.notification.openErrorSnackBar(
              "The requested resource was not found."
            );
            observer.error("The requested resource was not found.");
          } 

            this.notification.openErrorSnackBar(error);
            observer.error(error);
          
        });
    });
  }

  validateClaim(userid: number): Observable<any> {
    return new Observable((observer) => {
      const url = environment.apiUrl + `api/v1/claimDetails/${userid}/3`;

      axios
        .get(url, { headers: this.headers })
        .then((res) => {
          if (res.data?.recordExists) {
            observer.next(res.data);
            observer.complete();
          }

          observer.error("You have no rights to access this page");
        })
        .catch((err) => {
          if (err?.code === "ERR_NETWORK") {
            this.notification.openErrorSnackBar("Connection Error");
          } else {
            observer.error(err);
          }
        });
    });
  }

  getUserID(username: string): Observable<any> {
    const url =
      environment.apiUrl +
      `api/v1/Userinformation/${
        this.authenticationService.getCurrentUser().FactoryCode
      }/${username}`;

    const authHeader = `bearer ${this.token}`;

    return new Observable((observer) => {
      axios
        .get(url, {
          headers: {
            Authorization: authHeader,
          },
        })
        .then((response) => {
          observer.next(response.data);
          observer.complete();
        })
        .catch((error) => {
          if (error.response && error.response.status === 404) {
            this.notification.openErrorSnackBar(
              "The requested resource was not found"
            );
            observer.error("The requested resource was not found.");
          } else {
            observer.error("The requested resource was not found.");
            this.notification.openErrorSnackBar(error);
          }
        });
    });
  }

  updateTransfer(
    JobTransID: number,
    LeaderID: number,
    CurrentJobUserID: number,
    JobRoleUserID: number
  ): Observable<any> {
    return new Observable((observer) => {
      axios
        .post(
          this.baseUrl + "/transferoffstandard",
          { JobTransID, LeaderID, CurrentJobUserID, JobRoleUserID },
          { headers: this.headers }
        )
        .then((res) => {
          observer.next(res.data);
          observer.complete();
        })
        .catch((err) => {
          if (err?.code === "ERR_NETWORK") {
            this.notification.openErrorSnackBar("Connection Error");
          } else {
            observer.error(err);
          }
        });
    });
  }
}
