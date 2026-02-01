import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";
import { environment } from "src/environments/environment.prod";
@Injectable({
  providedIn: "root",
})
export class UserDashboardService {
  // Base URL for the Clocking API
  private baseUrl: string = environment.apiUrl + "api/v1/Userinformation";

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

  // Method to get all users
  public getUsers(): Observable<any> {
    this.token = this.assignToken();
    return new Observable((observer) => {
      axios
        .get(this.baseUrl, {
          headers: {
            Authorization: `bearer ${this.token}`,
          },
        })
        .then((response) => {
          console.log("response", response.data);
          const firstTenRows = response.data.slice(0, 10); // Get the first 10 rows
          console.log("First 10 rows:", firstTenRows); // Log the first 10 rows
          observer.next(response.data);

          //log url
          console.log("URL", this.baseUrl);

          observer.complete();
        })
        .catch((error) => {
          this.notification.openErrorSnackBar(error.response.data.message);
          observer.error(error);
        });
    });
  }

  // Method to create a new user
  public createUser(user: any): Observable<any> {
    this.token = this.assignToken();
    console.log("User to create:", user);
    return new Observable((observer) => {
      axios
        .post(this.baseUrl, user, {
          headers: {
            Authorization: `bearer ${this.token}`,
            'Content-Type': 'application/json'
          },
        })
        .then((response) => {
          this.notification.openSuccessSnackBar("User updated successfully");
          console.log("User created:", response.data);
          observer.next(response.data);
          observer.complete();
        })
        .catch((error) => {
          this.notification.openErrorSnackBar(error.response.data.message);
          console.error("Error creating user:", error);
          observer.error(error);
        });
    });
  }

  //http://www.smarttagsfl.lk:8080/api/v1/TerminalProfile
  // Method to get all terminals profiles
  public getTerminalProfiles(): Observable<any> {
    this.token = this.assignToken();
    return new Observable((observer) => {
      axios
        .get(environment.apiUrl + "api/v1/TerminalProfile", {
          headers: {
            Authorization: `bearer ${this.token}`,
          },
        })
        .then((response) => {
          console.log("response", response.data);
          observer.next(response.data);
          observer.complete();
        })
        .catch((error) => {
          this.notification.openErrorSnackBar(error.response.data.message);
          observer.error(error);
        });
    });
  }

  //localhost:5050/api/v1/Userinformation/SFL/33 
  //factoryId: string, epfNO: string
  // Method to get all users by factory and terminal
  public getUsersByFactoryAndEPF(
    factoryId: string,
    username: string
  ): Observable<any> {
    this.token = this.assignToken();
    console.log("getUsersByFactoryAndEPF")
    return new Observable((observer) => {
      axios
        .get(
          `${this.baseUrl}/${factoryId}/${username}`,
          {
            headers: {
              Authorization: `bearer ${this.token}`,
            },
          }
        )
        .then((response) => {
          console.log("response getUsersByFactoryAndTerminal", response.data);
          observer.next(response.data);
          observer.complete();
          //log url
          console.log("URL in getUsersByFactoryAndEPF", `${this.baseUrl}/${factoryId}/${username}`);
        })
        .catch((error) => {
          this.notification.openErrorSnackBar(error.response.data.message);
          console.log("getUsersByFactoryAndTerminal not working")
          observer.error(error);
        });
      });
    }

    //http://www.smarttagsfl.lk:8080/api/v1/Userinformation/userRoles
    // Method to get all user roles
    public getUserRoles(): Observable<any> {
      this.token = this.assignToken();
      return new Observable((observer) => {
        axios
          .get(environment.apiUrl + "api/v1/Userinformation/userRoles", {
            headers: {
              Authorization: `bearer ${this.token}`,
            },
          })
          .then((response) => {
            console.log("response", response.data);
            observer.next(response.data);
            observer.complete();
          })
          .catch((error) => {
            this.notification.openErrorSnackBar(error.response.data.message);
            observer.error(error);
          });
      });
    }

    //http://www.smarttagsfl.lk:8080/api/V1/UserMenu/MenuData
    // Method to get all user menus
    public getUserMenus(): Observable<any> {
      this.token = this.assignToken();
      return new Observable((observer) => {
        axios
          .get(environment.apiUrl + "api/V1/UserMenu/MenuData", {
            headers: {
              Authorization: `bearer ${this.token}`,
            },
          })
          .then((response) => {
            console.log("response", response.data);
            observer.next(response.data);
            observer.complete();
          })
          .catch((error) => {
            this.notification.openErrorSnackBar(error.response.data.message);
            observer.error(error);
          });
      });
    }


    //http://www.smarttagsfl.lk:8080/api/v1/UserMenu/4
    // Method to get all user menus by role ID
    public getUserMenusByRole(roleId: number): Observable<any> {
      this.token = this.assignToken();
      return new Observable((observer) => {
        axios
          .get(environment.apiUrl + `api/v1/UserMenu/${roleId}`, {
            headers: {
              Authorization: `bearer ${this.token}`,
            },
          })
          .then((response) => {
            console.log("response", response.data);
            observer.next(response.data);
            observer.complete();
          })
          .catch((error) => {
            this.notification.openErrorSnackBar(error.response.data.message);
            observer.error(error);
          });
      });
    }
  
    //http://www.smarttagsfl.lk:8080/api/v1/UserMenu/update post request
    // Method to update user menus
    public updateUserMenus( menus: any): Observable<any> {
      this.token = this.assignToken();
      console.log("menus", menus);
      return new Observable((observer) => {
        axios
          .post(environment.apiUrl + `api/v1/UserMenu/update`, menus, {
            headers: {
              Authorization: `bearer ${this.token}`,
            },
          })
          .then((response) => {
            this.notification.openSuccessSnackBar("User menus updated successfully");
            console.log("response", response.data);
            observer.next(response.data);
            observer.complete();
          })
          .catch((error) => {
            this.notification.openErrorSnackBar(error.response.data.message);
            observer.error(error);
          });
        });
      }
//http://www.smarttagsfl.lk:8080/api/v1/Userinformation/LeadRoles
// Method to get all lead roles
public getLeadRoles(): Observable<any> {
  this.token = this.assignToken();
  return new Observable((observer) => {
    axios
      .get(environment.apiUrl + "api/v1/Userinformation/LeadRoles", {
        headers: {
          Authorization: `bearer ${this.token}`,
        },
      })
      .then((response) => {
        console.log("response", response.data);
        observer.next(response.data);
        observer.complete();
      })
      .catch((error) => {
        this.notification.openErrorSnackBar(error.response.data.message);
        observer.error(error);
      });
  });
}
}
