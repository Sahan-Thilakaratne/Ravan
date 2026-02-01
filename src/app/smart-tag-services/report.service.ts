import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment.prod';
import { AuthenticationService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { Observable } from 'rxjs';
import { clockData, clockDataSumm, MasterJob, OffStand, PendingBundle, SummeryProduction } from '../shared/smarttag-models';
import axios from 'axios';


@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private baseUrl:string = environment.apiUrl+'/api/v1/Report';
  private token:string = "";

  constructor(private authenticationService:AuthenticationService,private notification:NotificationService,
    
  ) { 
    
  }

  assignToken():void{
    let user = this.authenticationService.getCurrentUser();
    this.token = user.token;
  }



  getSummeryReports(fromDate: any, toDate: any, operation: string, factorycode: string, cutFactory: string):Observable<SummeryProduction[]>{
    const params = {
      fromDate: fromDate,
      toDate: toDate,
      operation: operation,
      factorycode: factorycode,
      cutFactory: cutFactory
    }

    return new Observable(observer =>{
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`
        };
      axios.get(this.baseUrl,{params,headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        if(res.data.length>0){
          this.notification.openSnackBar('Successfully load the tracking data.');
        }
        else{
          this.notification.openSnackBar('No data available.')
        }
      }).catch(err=>{
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }

  getSizeReports(fromDate: any, toDate: any, operation: string, factorycode: string, cutFactory: string):Observable<SummeryProduction[]>{
    const params = {
      fromDate: fromDate,
      toDate: toDate,
      operation: operation,
      factorycode: factorycode,
      cutFactory: cutFactory
    }

    return new Observable(observer =>{
      console.log('size');
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`
        };
      axios.get(this.baseUrl+'/size',{params,headers}).then(res=>{
        console.log(res.data);
        observer.next(res.data);
        observer.complete();
        if(res.data.length>0){
          this.notification.openSnackBar('Successfully load the tracking data.');
        }
        else{
          this.notification.openSnackBar('No data available.')
        }
      }).catch(err=>{
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }

  getShadeReports(fromDate: any, toDate: any, operation: string, factorycode: string, cutFactory: string):Observable<SummeryProduction[]>{
    const params = {
      fromDate: fromDate,
      toDate: toDate,
      operation: operation,
      factorycode: factorycode,
      cutFactory: cutFactory
    }

    return new Observable(observer =>{
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`
        };
      axios.get(this.baseUrl+'/shade',{params,headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        if(res.data.length>0){
          this.notification.openSnackBar('Successfully load the tracking data.');
        }
        else{
          this.notification.openSnackBar('No data available.')
        }
      }).catch(err=>{
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }

  getOffStandReports(cFtyCD: string, ProductionDate: any, ReportFormat: string):Observable<any[]>{
    const params = {
      cFtyCD: cFtyCD.trim(),
      ProductionDate: ProductionDate,
      ReportFormat: ReportFormat
    }

    return new Observable(observer =>{
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`
        };
      axios.get(this.baseUrl+'/offStandSummery',{params,headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        if(res.data.length>0){
          this.notification.openSnackBar('Successfully load the tracking data.');
        }
        else{
          this.notification.openSnackBar('No data available.')
        }
      }).catch(err=>{
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }

  getOffStandByLineReports(cFtyCD: string, ProductionDate: any, ReportFormat: string):Observable<any[]>{
    const params = {
      cFtyCD: cFtyCD.trim(),
      ProductionDate: ProductionDate,
      ReportFormat: ReportFormat
    }

    return new Observable(observer =>{
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`
        };
      axios.get(this.baseUrl+'/offStandSummeryByLine',{params,headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        if(res.data.length>0){
          this.notification.openSnackBar('Successfully load the tracking data.');
        }
        else{
          this.notification.openSnackBar('No data available.')
        }
      }).catch(err=>{
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }

  getPendingBundleReports(styleNumber: string):Observable<PendingBundle[]>{
    const params = {
      cStyleNumber: styleNumber.trim()
    }

    return new Observable(observer =>{
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`
        };
      axios.get(this.baseUrl+'/pendingBundles',{params,headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        if(res.data.length>0){
          this.notification.openSnackBar('Successfully load the tracking data.');
        }
        else{
          this.notification.openSnackBar('No data available.')
        }
      }).catch(err=>{
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }

  getEmployeeClockData(fromDate: any, toDate: any, lineNumber: number):Observable<clockData[]>{
    const params = {
      fromDate: fromDate,
      toDate: toDate,
      lineId: lineNumber==0? null: lineNumber
    }

    return new Observable(observer =>{
      this.assignToken();
      const headers = {
        Authorization: `bearer ${this.token}`
        };
      axios.get(this.baseUrl+'/clockData',{params,headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        if(res.data.length>0){
          this.notification.openSnackBar('Successfully load the tracking data.');
        }
        else{
          this.notification.openSnackBar('No data available.')
        }
      }).catch(err=>{
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }
}
