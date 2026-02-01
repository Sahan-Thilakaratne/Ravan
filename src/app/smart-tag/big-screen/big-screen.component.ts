import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { MatSelectChange } from '@angular/material/select';
import { Subscription, timer } from 'rxjs';
import { BigScreenService } from 'src/app/smart-tag-services/big-screen.service';

@Component({
  selector: 'app-big-screen',
  templateUrl: './big-screen.component.html',
  styleUrls: ['./big-screen.component.css']
})
export class BigScreenComponent implements OnInit, OnDestroy {

  wip: any;
  // private updateSubscription!: Subscription;
  private dataSubscription: Subscription | null = null;
  showHeartbeat = true;
  showFlip = true;
  showFlip2 = true;
  showRotate: boolean = false;
  data: any = {};

  currentTime: string;
  private intervalId: any;
  hour: number = 0;
  currentHourActual: number = 0;
  totalDowntime: string;
  offstandard: number = 0;
  dayPlanTarget: number = 0;

  hrs: number=11;

  public userfty: string = "";
  public userLineID: number = 0;

  currentDate: string;
  dateFormat:string;

  planningHrs:number;
  lineNumber: number = 1;

  private pollingInterval = 10000;
  private timerSubscriptionHourly: Subscription | null = null;
  private timerSubscriptionBreakdown: Subscription | null = null;
  private timerSubscriptionEmployeeDetails:Subscription |null=null;
 

  constructor(private renderer: Renderer2,
    private api: BigScreenService
  ) { }

  currentTheme: string = 'theme-green';
  changeTheme(event: MatSelectChange) {
    const selectedValue = event.value;

    if (this.currentTheme) {
      this.renderer.removeClass(document.body, this.currentTheme);
    }

    // Add the new theme class
    this.currentTheme = selectedValue;
    this.renderer.addClass(document.body, this.currentTheme);
  }

  ngOnInit(): void {
  
    (document.body.style as any).zoom = '0.25';
  
    //console.log("insertLine:",this.inputLine);
    this.api.token = this.api.assignToken();
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0'); // Add leading zero
    const day = String(today.getDate()).padStart(2, '0');
    this.currentDate = `${year}-${month}-${day}`;

    const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: '2-digit', month: 'short' }; // Formatting options
    this.dateFormat = today.toLocaleDateString('en-US', options);


    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      const user = JSON.parse(currentUser);
      // get factory code and line id from user login 
      this.userfty = user.FactoryCode;
      //this.userLineID = user.LineID;
      console.log("FtyCD:", user.FactoryCode, "LineID:", user.LineID, "Current Date:", this.currentDate);
    } else {
      console.error('No userfty found');
    }

    this.intervalId = setInterval(() => {
      const now = new Date();
      this.currentTime = this.formatTime(now);
    }, 1000);


    const now = new Date();

    const savedLineNumber = localStorage.getItem('lineNumber');
    if (savedLineNumber) {
      this.lineNumber = parseInt(savedLineNumber);
    }
    this.loadData(this.lineNumber,now,this.currentDate);

    this.userLineID=this.lineNumber;
    console.log("savedLineNumber:",savedLineNumber)

    // this.totalDowntime = this.formatTime(now);
    // this.getOffStandard(this.userLineID, this.currentDate);
    // this.currentTime = this.formatTime(now);
    //this.getDashboardHourlyData(this.userLineID, this.currentDate,now);
    // this.getMachineBreakdownData(this.userLineID, this.currentDate);
    // this.getEmpDetailsData(this.userLineID, this.currentDate);
    // this.getlineDetailsData(this.userLineID, this.currentDate);
    // this.geOffStandardData(this.userLineID, this.currentDate);
    // this.getQuantity(now);
    // this.getEfficiencyData(this.userLineID, this.currentDate);
    // this.getPlanEfficiencyData(this.userLineID, this.currentDate);
    // this.getWIPData(this.userLineID, this.currentDate);
    // this.getIncentiveEarnedData(this.userLineID, this.currentDate);
    // this.getRunRateData(now);
    //this.getPlanningHoursData(this.userLineID,this.currentDate,this.userfty);

    // console.log("currentDate:",this.currentDate);
    // console.log("line no:",this.lineNumber);
    // this.route.params.subscribe(params=>{
    //   this.lineNumber = +params['lineNumber']; //http://localhost:4200/smartTag/big-screen?line=1
    //   console.log("currentDate:",this.currentDate);
    //   console.log("line no:",this.lineNumber);
    //   if (this.lineNumber) {
    //     console.log("currentDate:",this.currentDate);
    //     console.log("line no:",this.lineNumber);
    //     this.currentTime = this.formatTime(now);
    //     this.getlineDetailsData(this.lineNumber, this.currentDate);
    //     this.getDashboardHourlyData(this.lineNumber, this.currentDate,now);
    //     this.getMachineBreakdownData(this.lineNumber, this.currentDate);
    //     this.getEmpDetailsData(this.lineNumber, this.currentDate);
    //     this.geOffStandardData(this.lineNumber, this.currentDate);
    //     this.getQuantity(now);
    //     this.getEfficiencyData(this.lineNumber, this.currentDate);
    //     this.getPlanEfficiencyData(this.lineNumber, this.currentDate);
    //     this.getWIPData(this.lineNumber, this.currentDate);
    //     this.getIncentiveEarnedData(this.lineNumber, this.currentDate);
    //     this.getRunRateData(now);
    //     //this.getPlanningHoursData(this.lineNumber,this.currentDate,this.userfty);

    //   } else {
    //     //this.loadDefaultDashboard();
    //   }
    // });

    console.log("currentDate:",this.currentDate);
    console.log("line no:",this.userLineID);
  }

  updateLineNumber(): void {
    this.intervalId = setInterval(() => {
      const now = new Date();
      this.currentTime = this.formatTime(now);
    }, 1000);
    const now = new Date();
    if (this.lineNumber > 0) {
      localStorage.setItem('lineNumber', this.lineNumber.toString());
      this.loadData(this.lineNumber,now,this.currentDate);
    } else {
      console.error('Invalid Line Number');
    }
  }

  loadData(lineNumber: number,now:any,date:string): void {
    console.log("Now:",now)
    console.log('Loading data for Line Number:', lineNumber);
    this.stopcalling();
    this.totalDowntime = this.formatTime(now);
    this.currentTime = this.formatTime(now);
    const formattedDate =this.formatDate(now)
    console.log(formattedDate);
    this.getTimeSlotData(lineNumber,formattedDate,this.userfty);
    this.getDashboardHourlyData(lineNumber,this.currentDate);
    this.getMachineBreakdownData(this.lineNumber, this.currentDate);
    this.getEmpDetailsData(this.lineNumber, this.currentDate);
    this.getWIPData(this.lineNumber, this.currentDate);
    this.getPlanningHoursData(lineNumber,this.currentDate,this.userfty);
    this.getRunRateData();
  }

  stopcalling():void{
    if (this.timerSubscriptionHourly) {
      this.timerSubscriptionHourly.unsubscribe();
      this.timerSubscriptionHourly = null;
    }
    if (this.timerSubscriptionBreakdown) {
      this.timerSubscriptionBreakdown.unsubscribe();
      this.timerSubscriptionBreakdown = null;
    }
    if(this.timerSubscriptionEmployeeDetails){
      this.timerSubscriptionEmployeeDetails.unsubscribe();
      this.timerSubscriptionEmployeeDetails=null;
    }
    
  }

  ngOnDestroy(): void {
    (document.body.style as any).zoom = '1';
    //this.stopcalling();
  }

  padZero(num: number): string {
    // less than 10 add 0 before the num
    return num < 10 ? '0' + num : num.toString();
  }

  getOrdinal(n: number): string {
    let ord = 'th';
    if (n === 1 || n === 21) {
      ord = 'st';
    } else if (n === 2 || n === 22) {
      ord = 'nd';
    } else if (n === 3 || n === 23) {
      ord = 'rd';
    }
    return ord;
  }

  formatTime(date: Date): string {
    // set time format 00:00:00
    const hours = this.padZero(date.getHours());
    const minutes = this.padZero(date.getMinutes());
    const seconds = this.padZero(date.getSeconds());
    return `${hours}:${minutes}:${seconds}`;
  }

  //Hourly data 
  //Line details
  todayOutput: any[] = [];
  styleNumber: string;
  currentHourTarget: number = 0;
  totalTargetQty: number = 0;
  totalActualQty: number = 0;
  getDashboardHourlyData(lineid: number, date: string): void {
    this.timerSubscriptionHourly = timer(0, this.pollingInterval).subscribe(() => {
      //console.log("timer_status 0:","working")
      this.api.getDashboardHourly(lineid, date).subscribe((data) => {
        this.todayOutput = data as any[];
        //console.log(this.todayOutput);
        this.calculateCumulativeTotal();
        //console.log(this.calculateCumulativeTotal())
        this.getRunRateData();
      })

      this.api.getlineDetails(lineid, date).subscribe(
        (res: any) => {
          this.styleNumber = res.data.map((item: any) => item.cStyleNo);
          this.totalTargetQty = res.data.reduce((total: number, item: any) => {
            return total + item.nTarget; // Sum up nTarget for each hour
          }, 0);
          this.totalTargetQty = this.totalTargetQty * (this.hour);
          // this.currentHourTarget=res.data.map((item:any)=>item.nTarget);
          this.currentHourTarget = res.data[res.data.length - 1].nTarget;//latest
        },
        (error) => {
          console.error('Error during polling:', error);
        }
      );
    });
    console.log("timerSubscriptionHourly:",this.timerSubscriptionHourly)
  }
  //  {
  //   this.api.getDashboardHourly(lineid, date).subscribe((data) => {
  //     this.todayOutput = data as any[];
  //     //console.log(this.todayOutput);
  //     this.calculateCumulativeTotal();
  //     //console.log(this.calculateCumulativeTotal())
  //     this.getRunRateData(dt);
  //   })
  // }

  calculateCumulativeTotal(): number {
    this.totalActualQty = this.todayOutput.reduce(
      (total, hour) => total + hour.OUTPUT, 0
    );
    //console.log("cumulativeTotalOutput:", this.totalActualQty);
    return this.totalActualQty;
    
  }

  //off standard
  breakdown: number;
  RunningOffStandard: number;
  ApprovedOffStandard: number;
  getMachineBreakdownData(lineid: number, date: string) {
    this.timerSubscriptionBreakdown = timer(0, this.pollingInterval).subscribe(() => {
      //console.log("timer_status 1:","working")
      this.api.getMachineBreakdown(lineid, date).subscribe(
        (res:any) => {
          this.breakdown = res.data.map((item: any) => item.nMachineBreak);
        },
        (error) => {
          console.error('Error during polling:', error);
        }
      );
      this.api.geOffStandard(lineid, date).subscribe((res: any) => {
        this.totalDowntime = res[0].nTotal_offStanded;
        this.RunningOffStandard = res[0].nRunning_offStandard;
        this.ApprovedOffStandard = res[0].nApproved_offStandard;
      })
    });
    console.log("timerSubscriptionBreakdown:",this.timerSubscriptionBreakdown)
    // this.timerSubscription = timer(0, this.pollingInterval).subscribe(() => {
    //   this.api.getMachineBreakdown(lineid, date).subscribe(
    //     (res:any) => {
    //       this.breakdown = res.data.map((item: any) => item.nMachineBreak);
    //     },
    //     (error) => {
    //       console.error('Error during polling:', error);
    //     }
    //   );
    // });

    // this.api.getMachineBreakdown(lineid, date).subscribe((res: any) => {
    //   this.breakdown = res.data.map((item: any) => item.nMachineBreak);
    //   //console.log(this.breakdown);
    // })
  }

  //Emp details & Effieciency & Incentive
  manpower: number;
  absent_emp: number;
  actual_emp: number;
  nEmp_Required: number;
  nEmp_Transfer: number;
  actualEfficiency: number;
  planEfficiency: number;
  lastDayIncentive: string;
  totalIncentive: string;
  lastDayIncentiveF: number;
  totalIncentiveF: number;
  getEmpDetailsData(lineid: number, date: string) {
    this.timerSubscriptionEmployeeDetails = timer(0, this.pollingInterval).subscribe(() => {
      //console.log("timer_status 2:","working")
      this.api.getEmpDetails(lineid, date).subscribe(
        (res: any) => {
          this.manpower = res;
          this.absent_emp = res.data[0].nEmp_Absent;
          this.actual_emp = res.data[0].nEmp_Actual;
          this.nEmp_Required = res.data[0].nEmp_Required;
          this.nEmp_Transfer = res.data[0].nEmp_Transfer;
        },
        (error) => {
          console.error('Error during polling:', error);
        }
      );
      this.api.getEfficiency(lineid, date).subscribe((res: any) => {
        this.actualEfficiency = res[0].nEfficency;
      });
  
      this.api.getPlanEfficiency(lineid, date).subscribe((res: any) => {
        this.planEfficiency = res[0].nPlanEfecncy;
      });
      this.api.getInsentiveDetails(lineid, date).subscribe((res: any) => {
        this.lastDayIncentive = res[0].nIncentive_Lastday;
        this.totalIncentive = res[0].nIncentive_Total;
      })  
    });
    // this.api.getEmpDetails(lineid, date).subscribe((res: any) => {
    //   this.manpower = res;
    //   this.absent_emp = res.data[0].nEmp_Absent;
    //   this.actual_emp = res.data[0].nEmp_Actual;
    //   this.nEmp_Required = res.data[0].nEmp_Required;
    //   this.nEmp_Transfer = res.data[0].nEmp_Transfer;
    // })
  }

  totalIncentiveFloat(totalIncentiveF: number): string {
    this.totalIncentiveF = parseFloat(this.totalIncentive);
    return this.totalIncentiveF.toFixed(2);
  }
  lastDayIncentiveFloat(lastDayIncentiveF: number): string {
    this.lastDayIncentiveF = parseFloat(this.lastDayIncentive);
    return this.lastDayIncentiveF.toFixed(2);
  }
  //line details
  
  // getlineDetailsData(lineid: number, date: string): void {
  //   this.timerSubscriptionLineDetails = timer(0, this.pollingInterval).subscribe(() => {
  //   });
    
  //   // this.api.getlineDetails(lineid, date).subscribe((res: any) => {
  //   //   this.styleNumber = res.data.map((item: any) => item.cStyleNo);

  //   //   this.totalTargetQty = res.data.reduce((total: number, item: any) => {
  //   //     return total + item.nTarget; // Sum up nTarget for each hour
  //   //   }, 0);
  //   //   this.totalTargetQty = this.totalTargetQty * (this.hour);

  //   //   // this.currentHourTarget=res.data.map((item:any)=>item.nTarget);
  //   //   this.currentHourTarget = res.data[res.data.length - 1].nTarget;//latest

  //   //   //console.log("Total Target Quantity:", this.totalTargetQty);
  //   //   //console.log("Current Hour Target:", this.currentHourTarget);

  //   // })

  // }

  // wip:number;
  getWIPData(lineid: number, date: string) {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }

    this.api.getwipByDate(lineid, date).subscribe((res: any) => {
      this.wip = res[0].nWIP;
    })
  }
  
  //Run rate
  averagePerHour: number = 0;
  requiredPerHour: number = 0;
  getRunRateData(){

    if(this.hour<2)
      this.averagePerHour=Math.floor(this.totalActualQty/(1));
    else
      this.averagePerHour=Math.ceil(this.totalActualQty/(this.hour-1));

    //(dayplantarget-totalActualQty)/(totalhr-(currenthr+1))
    this.requiredPerHour= Math.ceil(((this.currentHourTarget*this.hrs)-this.totalActualQty)/(this.hrs-this.hour)); 
  }

  //get hourly output
  getOutput(hour: number): number {
    const hourData = this.todayOutput.find((h: any) => h.HOUR === hour);
    return hourData ? hourData.OUTPUT : 0;
  }

  getPlanningHoursData(lineid:number,date:string,factory:string){
    this.api.getPlanningHours(lineid,date,factory).subscribe((res:any)=>{
      this.planningHrs=res.PlanHours;
      this.hrs = Math.ceil(this.planningHrs);
      console.log(this.hrs);
    })
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Months are 0-indexed
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
  
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  }

  getTimeSlotData(lineid:number,date:string,factory:string){
    this.api.getTimeSlot(lineid,date,factory).subscribe((res:any)=>{
      this.hour=res.TimeSlot;
      console.log(this.hour)
    })
  }
}
