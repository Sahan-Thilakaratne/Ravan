import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";
import { environment } from "src/environments/environment.prod";
import {
  FoundRFIDBundle,
  PendingBundle,
  PendingRFID,
  RFIDAssignedBundle,
  SelectedCutLayerToCreateRfid,
} from "../shared/smarttag-models";

@Injectable({
  providedIn: "root",
})
export class BundleGenerationService {
  private baseUrl: string = environment.apiUrl + "api/v1/cutbundle";
  public token: string = "";
  private headers: any = {
    Authorization: `bearer ${this.token}`,
  };

  constructor(
    private authenticationService: AuthenticationService,
    private notification: NotificationService
  ) {
    
  }

  public assignToken() {
    let user = this.authenticationService.getCurrentUser();
    this.token = user.token;
    this.headers = {
      Authorization: `bearer ${this.token}`,
    };
  }

  getPendingBundles(): Observable<PendingBundle[]> {
    return new Observable((observer) => {
      axios
        .get(this.baseUrl + "/pendinglaynumbers", { headers: this.headers })
        .then((res) => {
          observer.next(res.data);
          observer.complete();
        })
        .catch((err) => {
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }

  postBundlesNumbers(data: string[]): Observable<any> {
    return new Observable((observer) => {
      axios
        .put(this.baseUrl + "/copylayers", data, { headers: this.headers })
        .then((res) => {
          observer.next(res.data);
          observer.complete();
          this.notification.openSnackBar("Generation is successfull!");
        })
        .catch((err) => {
          console.log(err.response.data.message);
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }

  getpendingRFIDs(bundleID: string): Observable<PendingRFID[]> {
    if (bundleID === "") {
      bundleID = "/";
    }

    return new Observable((observer) => {
      axios
        .post(
          this.baseUrl + "/pendingrfidassign",
          { bundleID },
          { headers: this.headers }
        )
        .then((res) => {
          observer.next(res.data);
          observer.complete();
        })
        .catch((err) => {
          observer.error(err);

          if (bundleID !== "0") {
            this.notification.openErrorSnackBar("Please type a valid number");
          } else {
            this.notification.openErrorSnackBar(err.response.data.message);
          }
        });
    });
  }

  getSelectedCutLayer(
    selectedData: PendingRFID,
    toggleStatus: boolean
  ): Observable<SelectedCutLayerToCreateRfid[]> {
    const selectedParameters = {
      CutID: selectedData.nCutID,
      LayNumber: selectedData.cLayNo.trim(),
      bundleID: toggleStatus ? selectedData.nBgbundle_nbr : "0",
    };

    return new Observable((observer) => {
      axios
        .post(this.baseUrl + "/selectedcutlayer", selectedParameters, {
          headers: this.headers,
        })
        .then((res) => {
          observer.next(res.data);
          observer.complete();
        })
        .catch((err) => {
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }

  postAssignedRFIDList(list: RFIDAssignedBundle[]): Observable<any> {
    return new Observable((observer) => {
      axios
        .post(this.baseUrl + "/assignrfid", list, { headers: this.headers })
        .then((res) => {
          observer.next(res.data);
          observer.complete();
          this.notification.openSuccessSnackBar(`Done !`);
        })
        .catch((err) => {
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }

  validateRFIDNumber(rfidNumber: string,status:string): Observable<FoundRFIDBundle[]> {
    const selectedParameters = {
      RfidNumber: rfidNumber,
      CheckRFID:status
    };

    return new Observable((observer) => {
      axios
        .post(this.baseUrl + "/checkvalidcard", selectedParameters, {
          headers: this.headers,
        })
        .then((res) => {
          observer.next(res.data);
          observer.complete();
        })
        .catch((err) => {
          observer.error(err);
          this.notification.openSnackBar(err.response.data.message);
        });
    });
  }
}
