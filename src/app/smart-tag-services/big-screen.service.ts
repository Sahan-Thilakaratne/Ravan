import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment.prod';
import { AuthenticationService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { Observable } from 'rxjs';
import axios from 'axios';

@Injectable({
  providedIn: 'root'
})
export class BigScreenService {
  private dashboardHourly:string=environment.apiUrl+'api/v1/Dashboard';
  private dashboardHourlyProduction:string=environment.apiUrl+'api/v1/DashboardHourlyProduction';
  public token: string = "";
  
  constructor(private authenticationService:AuthenticationService,private notification:NotificationService) { }

  assignToken(): string {
    let user = this.authenticationService.getCurrentUser();

    return user.token;
  }

  //get dashboard_hourly
  getDashboardHourly(lineid:number,date:string):Observable<any>{
    
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
  };

  return new Observable((observer) => {
    axios
      .get(`${this.dashboardHourly}/hourlyData?lineid=${lineid}&date=${date}`, { headers })
      .then((response) => {
        observer.next(response.data);
      })
      .catch((error) => {
        console.error('Error fetching WIP data:', error.response?.data?.message || error.message);
        observer.error(error);
      });
  });

  //3600000
  // return timer(0,  this.pollingInterval).pipe(
  //   switchMap(() =>
  //     axios.get(`${this.dashboardHourly}/hourlyData?lineid=${lineid}&date=${date}`,{headers})
  //       .then(response => response.data)
  //       // .then(response => {
  //       //   console.log("Response data:", response.data);
  //       //   return response.data;
  //       // })
  //       .catch(error => {
  //         console.error('Error fetching hourly data:', error.response.data.message);
  //         this.notification.openSnackBar(error.response.data.message);
  //         throw error;
  //       })
  //   )
  // );
  
    // return new Observable(observer =>{
    //   axios.get(`${this.dashboardHourly}/hourlyData?lineid=${lineid}&date=${date}`,{headers}).then(res=>{
    //     //console.log("pass")
    //     //console.log(res.data)
    //     observer.next(res.data);
    //     observer.complete();
    //     //this.notification.openSnackBar('Hourly Data Loaded')
    //   }).catch(err=>{
    //     console.log(err.response.data.message)
    //     observer.error(err);
    //     this.notification.openSnackBar(err.response.data.message)
    //   })
    // })
  }


  getMachineBreakdown(lineid:number,date:string){
    
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
  };

  return new Observable((observer) => {
      axios.get(`${this.dashboardHourly}/machineBreak?lineid=${lineid}&date=${date}`,{headers})
      .then((response) => {
        observer.next(response.data);
      })
      .catch((error) => {
        console.error('Error fetching machine breakdown data:', error.response?.data?.message || error.message);
        observer.error(error);
      });
  });
    // return new Observable(observer =>{
    //   axios.get(`${this.dashboardHourly}/machineBreak?lineid=${lineid}&date=${date}`,{headers}).then(res=>{
    //     observer.next(res.data);
    //     observer.complete();
    //   }).catch(err=>{
    //     console.log(err.response.data.message)
    //     observer.error(err);
    //     this.notification.openSnackBar(err.response.data.message)
    //   })
    // })
  }
  //emp details
  getEmpDetails(lineid:number,date:string){
    
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
  };
  // return timer(0, this.pollingInterval).pipe(
  //   switchMap(() =>
  //     axios.get(`${this.dashboardHourly}/empDetails?lineid=${lineid}&date=${date}`,{headers})
  //       .then(response => response.data)
  //       // .then(response => {
  //       //   console.log("Response data:", response.data);
  //       //   return response.data;
  //       // })
  //       .catch(error => {
  //         console.error('Error fetching employee data:', error.response.data.message);
  //         this.notification.openSnackBar(error.response.data.message);
  //         throw error;
  //       })
  //   )
  // );
    return new Observable(observer =>{
      axios.get(`${this.dashboardHourly}/empDetails?lineid=${lineid}&date=${date}`,{headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
      }).catch(err=>{
        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }
  //line details
  getlineDetails(lineid:number,date:string){
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
  };

  // return timer(0, this.pollingInterval).pipe(
  //   switchMap(() =>
  //     axios.get(`${this.dashboardHourly}/lineDetails?lineid=${lineid}&date=${date}`,{headers})
  //       .then(response => response.data)
  //       // .then(response => {
  //       //   console.log("Response data:", response.data);
  //       //   return response.data;
  //       // })
  //       .catch(error => {
  //         console.error('Error fetching off standard data:', error.response.data.message);
  //         this.notification.openSnackBar(error.response.data.message);
  //         throw error;
  //       })
  //   )
  // );
  return new Observable((observer) => {
    axios
      .get(`${this.dashboardHourly}/lineDetails?lineid=${lineid}&date=${date}`,{headers})
      .then((response) => {
        observer.next(response.data);
      })
      .catch(error => {
        console.error('Error fetching line details data:', error.response.data.message);
        observer.error(error);
      });
    });
  }

  //Offstandard
  geOffStandard(lineid:number,date:string){
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
  };

  return new Observable((observer) => {
    axios
      .get(`${this.dashboardHourly}/offStanded?lineid=${lineid}&date=${date}`,{headers})
      .then((response) => {
        observer.next(response.data);
      })
      .catch(error => {
        console.error('Error fetching off standard data:', error.response.data.message);
        observer.error(error);
      });
  });
  // return timer(0, this.pollingInterval).pipe(
  //   switchMap(() =>
  //     axios.get(`${this.dashboardHourly}/offStanded?lineid=${lineid}&date=${date}`,{headers})
  //       .then(response => response.data)
  //       // .then(response => {
  //       //   console.log("Response data:", response.data);
  //       //   return response.data;
  //       // })
  //       .catch(error => {
  //         console.error('Error fetching off standard data:', error.response.data.message);
  //         this.notification.openSnackBar(error.response.data.message);
  //         throw error;
  //       })
  //   )
  // );
  }

  //Efficiency

  getEfficiency(lineid:number,date:string){
    
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
  };

  return new Observable((observer) => {
    axios
      .get(`${this.dashboardHourly}/EfficiencyData?lineid=${lineid}&date=${date}`,{headers})
      .then((response) => {
        observer.next(response.data);
      })
      .catch(error => {
        console.error('Error fetching efficiency data:', error.response.data.message);
        observer.error(error);
      });
  });
  // return timer(0, this.pollingInterval).pipe(
  //   switchMap(() =>
  //     axios.get(`${this.dashboardHourly}/EfficiencyData?lineid=${lineid}&date=${date}`,{headers})
  //       .then(response => response.data)
  //       // .then(response => {
  //       //   console.log("Response data:", response.data);
  //       //   return response.data;
  //       // })
  //       .catch(error => {
  //         console.error('Error fetching efficiency data:', error.response.data.message);
  //         this.notification.openSnackBar(error.response.data.message);
  //         throw error;
  //       })
  //   )
  // );
  }
  
  getPlanEfficiency(lineid:number,date:string){
    
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
  };

  return new Observable((observer) => {
    axios
      .get(`${this.dashboardHourly}/PlanEfficiencyData?lineid=${lineid}&date=${date}`,{headers})
      .then((response) => {
        observer.next(response.data);
      })
      .catch(error => {
        console.error('Error fetching Plan Efficiency data:', error.response.data.message);
        observer.error(error);
      });
  });
  // return timer(0, this.pollingInterval).pipe(
  //   switchMap(() =>
  //     axios.get(`${this.dashboardHourly}/PlanEfficiencyData?lineid=${lineid}&date=${date}`,{headers})
  //       .then(response => response.data)
  //       // .then(response => {
  //       //   console.log("Response data:", response.data);
  //       //   return response.data;
  //       // })
  //       .catch(error => {
  //         console.error('Error fetching plan efficiency data:', error.response.data.message);
  //         this.notification.openSnackBar(error.response.data.message);
  //         throw error;
  //       })
  //   )
  // );
  }

  // getwipByDate(lineid:number,date:string){
  //   //this.assignToken();
  //   const headers={
  //     Authorization:`bearer ${this.token}`
  // };

  
  //   return new Observable(observer =>{
  //     axios.get(`${this.dashboardHourly}/wipByDate?lineid=${lineid}&date=${date}`,{headers}).then(res=>{
  //       console.log(res.data)
  //       observer.next(res.data);
  //       observer.complete();
  //     }).catch(err=>{
  //       console.log(err.response.data.message)
  //       observer.error(err);
  //       this.notification.openSnackBar(err.response.data.message)
  //     })
  //   })
  // }

  getwipByDate(lineid: number, date: string): Observable<any> {
    const headers = { Authorization: `bearer ${this.token}` };
    return new Observable((observer) => {
      axios
        .get(`${this.dashboardHourly}/wipByDate?lineid=${lineid}&date=${date}`,{headers})
        .then((response) => {
          observer.next(response.data);
        })
        .catch(error => {
          console.error('Error fetching WIP data:', error.response.data.message);
          observer.error(error);
        });
    });

    // return timer(0, this.pollingInterval).pipe(
    //   switchMap(() =>
    //     axios.get(`${this.dashboardHourly}/wipByDate?lineid=${lineid}&date=${date}`, { headers })
    //       .then(response => response.data)
    //       // .then(response => {
    //       //   console.log("Response data:", response.data);
    //       //   return response.data;
    //       // })
    //       .catch(error => {
    //         console.error('Error fetching WIP data:', error.response.data.message);
    //         this.notification.openSnackBar(error.response.data.message);
    //         throw error;
    //       })
    //   )
    // );
  }

  getInsentiveDetails(lineid:number,date:string){
    //this.assignToken();
    const headers={
      Authorization:`bearer ${this.token}`
  };

  return new Observable((observer) => {
    axios
      .get(`${this.dashboardHourly}/incentiveDetails?lineid=${lineid}&date=${date}`,{headers})
      .then((response) => {
        observer.next(response.data);
      })
      .catch(error => {
        console.error('Error fetching incentive Details:', error.response.data.message);
        observer.error(error);
      });
  });
  // return timer(0,this.pollingInterval).pipe(
  //   switchMap(()=>
  //     axios.get(`${this.dashboardHourly}/incentiveDetails?lineid=${lineid}&date=${date}`,{headers})
  //       .then(res=> res.data)
  //       // console.log(res.data)
  //       // observer.next(res.data);
  //       // observer.complete();
  //     .catch(err=>{
  //       console.error('Error fetching incentive data:', err.response.data.message);
  //         this.notification.openSnackBar(err.response.data.message);
  //         throw err;
  //     })
  //   ));

  }


  getPlanningHours(lineid:number,date:string,factory:string){
    const headers={
      Authorization:`bearer ${this.token}`
  };

  console.log(date,factory,lineid)
  return new Observable((observer) => {
    axios
      .get(`${this.dashboardHourlyProduction}/planHours?date=${date}&factory=${factory}&line=${lineid}`,{headers})
      .then((response) => {
        console.log(response.data)
        observer.next(response.data);
      })
      .catch(error => {
        console.error('Error fetching planning hours:', error.response.data.message);
        observer.error(error);
      });
  });
  }

  getTimeSlot(lineid:number,date:string,factory:string){
    const headers={
      Authorization:`bearer ${this.token}`
  };

  console.log(date,factory,lineid)
  return new Observable((observer) => {
    axios
      .get(`${this.dashboardHourlyProduction}/timeslot?date=${date}&factory=${factory}&line=${lineid}`,{headers})
      .then((response) => {
        console.log(response.data)
        observer.next(response.data);
      })
      .catch(error => {
        console.error('Error fetching time slot Details:', error.response.data.message);
        observer.error(error);
      });
  });
  }
}

