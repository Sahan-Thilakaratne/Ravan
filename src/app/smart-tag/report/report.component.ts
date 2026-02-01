import { Component, OnInit } from '@angular/core';
import { BehaviorSubject, combineLatest, map, Observable, tap } from 'rxjs';
import { clockData, clockDataSumm, Factory, groupeByLine, MasterJob, MasterLine, OffStand, StyleMasterBasic, SummeryProduction } from 'src/app/shared/smarttag-models';
import { MasterJobService } from 'src/app/smart-tag-services/master-job.service';
import { ReportService } from 'src/app/smart-tag-services/report.service';
import { jsPDF } from "jspdf";  
import autoTable from 'jspdf-autotable';
import { NotificationService } from 'src/app/core/services/notification.service';
import * as XLSX from 'xlsx';
import { DatePipe } from '@angular/common';
import { CompanyService } from 'src/app/smart-tag-services/company.service'
import { FormControl } from '@angular/forms';
import { StyleMasterService } from 'src/app/smart-tag-services/style-master.service';
import { MasterLineService } from 'src/app/smart-tag-services/master-line.service';

export interface groupeByOperation {
  operation: string;
  clockData: any;
}

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.css']
})




export class ReportComponent implements OnInit {
  fromDate: Date = new Date();
  toDate: Date = new Date();
  operationType: string ='';
  masterJobs$: Observable<MasterJob[]> | undefined;
  SummeryProduction$: Observable<SummeryProduction[]> | undefined;
  summeryData: SummeryProduction[] | undefined;
  data : any[] | undefined ;
  reportType: number = 0;
  factoryCode: string;
  isOffStand: boolean;
  fromDateLable: string = 'From Date';
  OffStandData$: Observable<OffStand[]>;
  OffStandData: OffStand[];
  factoryName: string;
  user:string;


  public styleSearchSubject = new BehaviorSubject<string>('');
  public styleSearch$ = this.styleSearchSubject.asObservable();
  styleMasterBasic$: Observable<StyleMasterBasic[]>;
  filteredStyle$: Observable<StyleMasterBasic[]>;

  countryCtrl: FormControl;
  isMatcardEnabled:boolean=false; //new
  isStyleEnabaled: boolean;
  isEnabledFromDate: boolean;
  isEnabledToDate: boolean;
  isEnabledOperationType: boolean;
  isLineEnabled: boolean;
  isButtonsEnabled:boolean; //new
  isExcelReport: boolean;

  getMasterLines:MasterLine[]=[];
  selectedLine: number;
  EmployeeCloclData$: Observable<clockData[]>;
  clockData: clockData[];
  clockSumm: clockDataSumm[];
  lineWiseClock: groupeByLine[] = [];
  groupeByOperations: groupeByOperation[]=[];

  

  constructor(
    private masterJobService: MasterJobService, 
    private reportService: ReportService,
    private notification:NotificationService,
    private datePipe: DatePipe,
    private companyService: CompanyService,
    private styleMasterService:StyleMasterService,
    private masterLineService: MasterLineService
  ) { 
    this.countryCtrl = new FormControl();
    this.countryCtrl.valueChanges.subscribe(value=>{
      this.styleSearchSubject.next(value);
      
      // this.selectedStyle = value;
      // this.loadData(this.selectedStyle);
    })
  }

  ngOnInit(): void {
    const currentUserJson = localStorage.getItem("currentUser");
    if (currentUserJson) {
      // Parse the JSON string back into an object
      const currentUser = JSON.parse(currentUserJson);
    
      // Access the FactoryCode value
      this.factoryCode = currentUser.FactoryCode;
      this.user = currentUser.username;

      this.companyService.getFactoryDetails(this.factoryCode).subscribe((fac: Factory[])=>{
        fac.forEach((x:Factory)=>{
          this.factoryName = x['cFactoryName'];
        })
      })
    
      // this.factoryName = 'Star Garments Pvt Ltd';
      // console.log("FactoryCodes Using In Star :", this.factoryCode);
    } else {
      console.log("No currentUser found in Local Storage.");
    }

    this.masterJobs$ = this.masterJobService.getMasterJobsByFactory(this.factoryCode);

    this.styleMasterBasic$ = this.styleMasterService.getStyleMasterBasicCached();
    this.filteredStyle$ = combineLatest([
      this.styleMasterBasic$,
      this.styleSearch$
    ]).pipe(
      map(([styleList, searchStyle])=>{
        const result = styleList.filter((f)=>{
        return f.cStyleNumber.includes(searchStyle.toUpperCase())? f: null;})
        return result;
      })
    )
    
  }

  // new code

  
  // reports = [
  //   { id: 1, name: 'Operation Wise Summary Report', color: '#009688' },
  //   { id: 2, name: 'Operation Wise Detail Report (By Size)', color: '#009688' },
  //   { id: 3, name: 'Operation Wise Detail Report (By Size and Shade)', color: '#009688' },
  //   { id: 8, name: 'Pending Bundles', color: '#009688' },
  //   { id: 4, name: 'Off-Stand Summary By Hour', color: '#009688' },
  //   { id: 5, name: 'Off-Stand Details By Hour', color: '#009688' },
  //   { id: 6, name: 'Off-Stand Summary By Line', color: '#009688' },
  //   { id: 7, name: 'Off-Stand Details By Line', color: '#009688' },
  //   { id: 9, name: 'Clock Details', color: '#009688' }
  // ];

  reports = [
    { id: 1, name: 'Operation Wise Summary Report', color: '#1A596E',image:'assets/images/summary.png' },
    { id: 2, name: 'Operation Wise Detail Report (By Size)', color: '#2B4063',image:'assets/images/OD_size_report.png'},
    { id: 3, name: 'Operation Wise Detail Report (By Size and Shade)', color: '#27408E',image:'assets/images/OD_size_shape_report.png' },
    { id: 8, name: 'Pending Bundles', color: '#0B7078',name2:'Pending Bundles',image: 'assets/images/pending_bundles.png' },
    { id: 4, name: 'Off-Stand Summary By Hour', color: '#342758',name2:'Off-Stand Summary By Hour',image: 'assets/images/Offstand_summary_byHour.png' },
    { id: 5, name: 'Off-Stand Details By Hour', color: '#304FAF',name2:'Off-Stand Details By Hour',image: 'assets/images/Offstand_details_byHour.png' },
    { id: 6, name: 'Off-Stand Summary By Line', color: '#00807E',name2:'Off-Stand Summary By Line',image: 'assets/images/Offstand_summary_byline.png' },
    { id: 7, name: 'Off-Stand Details By Line', color: '#512663',name2:'Off-Stand Details By Line',image:'assets/images/Offstand_details_byline.png' },
    { id: 9, name: 'Clock Details', color: '#536CB5',name2:'Clock Details',image:'assets/images/clock.png' }
  ];

  // reportType: number | null = null;
  // isEnabledFromDate = false;
  // isEnabledToDate = false;
  // isEnabledOperationType = false;
  // isStyleEnabaled = false;
  // isLineEnabled = false;
  // isExcelReport = false;
  // fromDateLable = 'From Date';
  // fromDate: any;
  // toDate: any;
  // operationType: string | null = null;
  // selectedLine: number | null = null;
  // getMasterLines: any[] = [];
  // masterJobs$: any;
  // filteredStyle$: any;
  // countryCtrl: any;

  selectTile(reportId: number) {
    this.reportType = reportId;
    this.radioButtonChange();
  }

  // radioButtonChange() {
  //   if ([4, 5, 6, 7].includes(this.reportType!)) {
  //     this.fromDateLable = 'Production Date';
  //     this.isEnabledFromDate = true;
  //     this.isEnabledToDate = false;
  //     this.isEnabledOperationType = false;
  //     this.isStyleEnabaled = false;
  //     this.isLineEnabled = false;
  //     this.isExcelReport = false;
  //   } else if (this.reportType === 8) {
  //     this.isEnabledFromDate = false;
  //     this.isEnabledToDate = false;
  //     this.isEnabledOperationType = false;
  //     this.isStyleEnabaled = true;
  //     this.isLineEnabled = false;
  //     this.isExcelReport = false;
  //   } else if (this.reportType === 9) {
  //     this.fromDateLable = 'From Date';
  //     this.isEnabledFromDate = true;
  //     this.isEnabledToDate = true;
  //     this.isEnabledOperationType = false;
  //     this.isStyleEnabaled = false;
  //     this.isLineEnabled = true;
  //     this.isExcelReport = false;

  //     // Fetch master lines
  //     this.getMasterLines = []; // Update with actual API call
  //   } else if ([1, 2, 3].includes(this.reportType!)) {
  //     this.isEnabledFromDate = true;
  //     this.isEnabledToDate = true;
  //     this.isEnabledOperationType = true;
  //     this.isStyleEnabaled = false;
  //     this.isLineEnabled = false;
  //     this.isExcelReport = true;
  //   }
  // }

  // end code

  radioButtonChange(){
    if(this.reportType == 4 || this.reportType == 5 || this.reportType == 6 || this.reportType == 7){
      this.isMatcardEnabled=true; //new
      this.fromDateLable = 'Production Date';
      this.isEnabledFromDate = true;
      this.isEnabledToDate = false;
      this.isEnabledOperationType = false;
      this.isOffStand = true;
      this.isStyleEnabaled = false;
      this.isLineEnabled = false;
      this.isButtonsEnabled=true; //new
      this.isExcelReport = false;
    }
    else if(this.reportType == 8){
      this.isMatcardEnabled=true; //new
      this.isEnabledFromDate = false;
      this.isEnabledToDate = false;
      this.isEnabledOperationType = false;
      this.isStyleEnabaled = true;
      this.isOffStand = false;
      this.isLineEnabled = false;
      this.isButtonsEnabled=true; //new
      this.isExcelReport = false;
    }
    else if(this.reportType == 9){
      this.isMatcardEnabled=true; //new
      this.fromDateLable = 'From Date';
      this.isEnabledFromDate = true;
      this.isEnabledToDate = true;
      this.isEnabledOperationType = false;
      this.isStyleEnabaled = false;
      this.isOffStand = false;
      this.isLineEnabled = true;
      this.isButtonsEnabled=true; //new
      this.isExcelReport = false;

      this.masterLineService.token=this.masterLineService.assignToken();
      this.masterLineService.getMasterLine(this.factoryCode).subscribe(result=>{
        this.getMasterLines=result;
    })
    }
    else if(this.reportType == 1 || this.reportType == 2 || this.reportType == 3){
      this.isMatcardEnabled=true; //new
      this.isEnabledFromDate = true;
      this.isEnabledToDate = true;
      this.fromDateLable = 'From Date';
      this.isEnabledOperationType = true;
      this.isOffStand = false;
      this.isStyleEnabaled = false;
      this.isLineEnabled = false;
      this.isButtonsEnabled=true; //new
      this.isExcelReport = true;
    }
  }

  printReport(type: string){
    switch(type){
      case "1":
          this.printSummeryReport();
          break;       
      case "2":
        {
          this.printSizeReport()
          break;
        }
        case "3":
          {
            this.printSShadeReport();
            break;
          } 
          case "4":
            {
              this.printOffStandSummery();
              break;
            }
            case "5":
            {
              this.printOffStandDetails();
              break;
            }
            case "6":
            {
              this.printOffStandSummeryByLine();
              break;
            }
            case "7":
            {
              this.printOffStandDetailByLine();
              break;
            }
            case "8":
            {
              this.printPendingBundle(this.countryCtrl.value);
              break;
            }

            case "9":
            {
              this.printClockDetails();
              break;
            }
      default:{
        this.notification.openSnackBar('Select Report Type.');
        break;
      }
    }
  }

  printSummeryReport(){
    if(this.fromDate > this.toDate){
      this.notification.openSnackBar('From Date should less thann or equal to To Date');
    }
    else if(this.operationType == "None" || this.operationType == ''){
      this.notification.openSnackBar('Select Operation Type');
    }
    else{
      this.SummeryProduction$ = this.reportService.getSummeryReports(this.datePipe.transform(new Date(this.fromDate),"yyyy-MM-dd"),this.datePipe.transform(new Date(this.toDate),"yyyy-MM-dd"), this.operationType,this.factoryCode,this.factoryCode);

      this.SummeryProduction$.subscribe(((elem)=>{
      this.summeryData = elem;

      const doc = new jsPDF();

      // Add content to the PDF.
      doc.setFontSize(16);
      doc.text(this.factoryName.toString(), 10, 10);
      doc.setFontSize(12);
      doc.text(
        'Summary Of Bundle '+this.operationType+' - From '+ (new Date(this.fromDate)).toDateString()+' To '+(new Date(this.toDate)).toDateString(),
        10,
        20,
      );

      // Create a table using `jspdf-autotable`.
      const headers = [['Line', 'Cut Number', 'Style','Color','Quantity']];

      var result:any = [];

      this.summeryData = this.summeryData.sort(function(a, b) {
        var textA = a.cSectionName.toUpperCase();
        var textB = b.cSectionName.toUpperCase();
        return (textA < textB) ? -1 : (textA > textB) ? 1 : 0;
    });
      let qty =0;let preElement = '';
      this.summeryData.forEach(element => {
        if(preElement != element.cSectionName){
          if(qty != 0){
            let data = ['Total', '','','',qty.toString()];
            result.push(Object.assign({}, data));
            qty = element.nTQty;
            preElement = element.cSectionName;
            data = [element.cSectionName, element.cBgCut_nbr,element.cStyleNumber,element.cBgColor,element.nTQty.toString()];
            result.push(Object.assign({}, data));
          }
          else{
            qty = element.nTQty;
            preElement = element.cSectionName;
            let data = [element.cSectionName, element.cBgCut_nbr,element.cStyleNumber,element.cBgColor,element.nTQty.toString()];
            result.push(Object.assign({}, data));
          }
        }
        else{
            qty = qty + element.nTQty;
            let data = [element.cSectionName, element.cBgCut_nbr,element.cStyleNumber,element.cBgColor,element.nTQty.toString()];
            result.push(Object.assign({}, data));
        }
        
      });

      let data = ['Total', '','','',qty.toString()];
      result.push(Object.assign({}, data));

      autoTable(doc, {
        head: headers,
        body: result,
        startY: 30, // Adjust the `startY` position as needed.
      });

      //footer
      const pageCount = doc.internal.pages.length-1;
      for (var i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.line(10,280,doc.internal.pageSize.width - 15, 280);
        doc.setFontSize(9);
        doc.text('SmartTag System | Page: '+ String(i)+ ' | User: '+ this.user+' | Print on: '+ (new Date).toLocaleString(),10,287);
        // doc.text('SmartTag System',10,287);
        // doc.text('Page ' + String(i) , doc.internal.pageSize.width / 2, 287, {
        //   align: 'center'
        // });
        // doc.text('User: '+ this.user+'   Print on: '+ (new Date).toLocaleString(),doc.internal.pageSize.width,287,{align: 'right'});
      }

      doc.save('Summery_Of_bundle_'+this.operationType+'.pdf');
      }))
    }
  }

  printSizeReport(){
    if(this.fromDate > this.toDate){
      this.notification.openSnackBar('From Date should less thann or equal to To Date');
    }
    else if(this.operationType == "None" || this.operationType == ''){
      this.notification.openSnackBar('Select Operation Type');
    }
    else{
      this.SummeryProduction$ = this.reportService.getSizeReports(this.datePipe.transform(new Date(this.fromDate),"yyyy-MM-dd"),this.datePipe.transform(new Date(this.toDate),"yyyy-MM-dd"), this.operationType,this.factoryCode,this.factoryCode);

      this.SummeryProduction$.subscribe(((elem)=>{
      this.summeryData = elem;

      const doc = new jsPDF();

      // Add content to the PDF.
      doc.setFontSize(16);
      doc.text(this.factoryName.toString(), 10, 10);
      doc.setFontSize(12);
      doc.text(
        'Summary Of Bundle '+this.operationType+' - From '+ (new Date(this.fromDate)).toDateString()+' To '+(new Date(this.toDate)).toDateString(),
        10,
        20,
      );

      // Create a table using `jspdf-autotable`.
      const headers = [['Line', 'Cut Number', 'Style','Color','Size','Quantity']];

      var result:any = [];

      this.summeryData = this.summeryData.sort(function(a, b) {
        var textA = a.cSectionName.toUpperCase();
        var textB = b.cSectionName.toUpperCase();
        return (textA < textB) ? -1 : (textA > textB) ? 1 : 0;
    });
      let qty =0;let preElement = '';
      this.summeryData.forEach(element => {
        if(preElement != element.cSectionName){
          if(qty != 0){
            let data = ['Total', '','','','',qty.toString()];
            result.push(Object.assign({}, data));
            qty = element.nTQty;
            preElement = element.cSectionName;
            data = [element.cSectionName, element.cBgCut_nbr,element.cStyleNumber,element.cBgColor,element.BgSize,element.nTQty.toString()];
            result.push(Object.assign({}, data));
          }
          else{
            qty = element.nTQty;
            preElement = element.cSectionName;
            let data = [element.cSectionName, element.cBgCut_nbr,element.cStyleNumber,element.cBgColor,element.BgSize,element.nTQty.toString()];
            result.push(Object.assign({}, data));
          }
        }
        else{
            qty = qty + element.nTQty;
            let data = [element.cSectionName, element.cBgCut_nbr,element.cStyleNumber,element.cBgColor,element.BgSize,element.nTQty.toString()];
            result.push(Object.assign({}, data));
        }
        
      });

      let data = ['Total', '','','','',qty.toString()];
      result.push(Object.assign({}, data));

      autoTable(doc, {
        head: headers,
        body: result,
        startY: 30, // Adjust the `startY` position as needed.
      });

      //footer
      const pageCount = doc.internal.pages.length-1;
      for (var i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.line(10,280,doc.internal.pageSize.width - 15, 280);
        doc.setFontSize(9);
        doc.text('SmartTag System | Page: '+ String(i)+ ' | User: '+ this.user+' | Print on: '+ (new Date).toLocaleString(),10,287);
      }

      doc.save('Summery_Of_bundle_'+this.operationType+'.pdf');
      }))
    }
  }

  printSShadeReport(){
    if(this.fromDate > this.toDate){
      this.notification.openSnackBar('From Date should less thann or equal to To Date');
    }
    else if(this.operationType == "None" || this.operationType == ''){
      this.notification.openSnackBar('Select Operation Type');
    }
    else{
      this.SummeryProduction$ = this.reportService.getShadeReports(this.datePipe.transform(new Date(this.fromDate),"yyyy-MM-dd"),this.datePipe.transform(new Date(this.toDate),"yyyy-MM-dd"), this.operationType,this.factoryCode,this.factoryCode);

      this.SummeryProduction$.subscribe(((elem)=>{
      this.summeryData = elem;

      const doc = new jsPDF();

      // Add content to the PDF.
      doc.setFontSize(16);
      doc.text(this.factoryName.toString(), 10, 10);
      doc.setFontSize(12);
      doc.text(
        'Summary Of Bundle '+this.operationType+' - From '+ (new Date(this.fromDate)).toDateString()+' To '+(new Date(this.toDate)).toDateString(),
        10,
        20,
      );

      // Create a table using `jspdf-autotable`.
      const headers = [['Line', 'Cut Number', 'Style','Color','Size','Shade','Quantity']];

      var result:any = [];

      this.summeryData = this.summeryData.sort(function(a, b) {
        var textA = a.cSectionName.toUpperCase();
        var textB = b.cSectionName.toUpperCase();
        return (textA < textB) ? -1 : (textA > textB) ? 1 : 0;
    });
      let qty =0;let preElement = '';
      this.summeryData.forEach(element => {
        if(preElement != element.cSectionName){
          if(qty != 0){
            let data = ['Total', '','','','',qty.toString()];
            result.push(Object.assign({}, data));
            qty = element.nTQty;
            preElement = element.cSectionName;
            data = [element.cSectionName, element.cBgCut_nbr,element.cStyleNumber,element.cBgColor,element.BgSize,element.cBgshade,element.nTQty.toString()];
            result.push(Object.assign({}, data));
          }
          else{
            qty = element.nTQty;
            preElement = element.cSectionName;
            let data = [element.cSectionName, element.cBgCut_nbr,element.cStyleNumber,element.cBgColor,element.BgSize,element.cBgshade,element.nTQty.toString()];
            result.push(Object.assign({}, data));
          }
        }
        else{
            qty = qty + element.nTQty;
            let data = [element.cSectionName, element.cBgCut_nbr,element.cStyleNumber,element.cBgColor,element.BgSize,element.cBgshade,element.nTQty.toString()];
            result.push(Object.assign({}, data));
        }
        
      });

      let data = ['Total', '','','','','',qty.toString()];
      result.push(Object.assign({}, data));

      autoTable(doc, {
        head: headers,
        body: result,
        startY: 30, // Adjust the `startY` position as needed.
      });

            //footer
      const pageCount = doc.internal.pages.length-1;
      for (var i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.line(10,280,doc.internal.pageSize.width - 15, 280);
        doc.setFontSize(9);
        doc.text('SmartTag System | Page: '+ String(i)+ ' | User: '+ this.user+' | Print on: '+ (new Date).toLocaleString(),10,287);
      }

      doc.save('Summery_Of_bundle_'+this.operationType+'.pdf');
      }))
    }
  }

  printOffStandSummery(){

      this.OffStandData$ = this.reportService.getOffStandReports(this.factoryCode, 
        this.datePipe.transform(new Date(this.fromDate),"yyyy-MM-dd"),'SUMMARY');

      this.OffStandData$.subscribe(((elem)=>{
      this.OffStandData = elem;

      const doc = new jsPDF();

      // Add content to the PDF.
      doc.setFontSize(16);
      doc.text(this.factoryName.toString(), 10, 10);
      doc.setFontSize(12);
      doc.text(
        'Off-stand time values by hour on : ' + (new Date(this.fromDate)).toDateString(),
        10,
        20,
      );

      // Create a table using `jspdf-autotable`.
      const headers = [['Line', 'Off std code', 'Off_std_Desc','Hour 1','Hour 2','Hour 3','Hour 4','Hour 5','Hour 6','Hour 7','Hour 8','Hour 9','Hour 10','Total']];

      var result:any = [];

      this.OffStandData = this.OffStandData.sort(function(a, b) {
        var textA = a.cSectionName.toUpperCase();
        var textB = b.cSectionName.toUpperCase();
        return (textA < textB) ? -1 : (textA > textB) ? 1 : 0;
    });
      let qty =0;let preElement = '';
      this.OffStandData.forEach(element => {
        let data = [element.cSectionName, element.OffStdCode,element.cOffStandardDescription,element.Hrs1.toString(),element.Hrs2.toString(),element.Hrs3.toString(),element.Hrs4.toString()
          ,element.Hrs5.toString(),element.Hrs6.toString(),element.Hrs7.toString(),element.Hrs8.toString(),element.Hrs9.toString(),element.Hrs10.toString(),element.TotalMinute.toString()
        ];
            result.push(Object.assign({}, data));
        
      });

      autoTable(doc, {
        head: headers,
        body: result,
        startY: 30, // Adjust the `startY` position as needed.
      });

            //footer
            const pageCount = doc.internal.pages.length-1;
            for (var i = 1; i <= pageCount; i++) {
              doc.setPage(i)
              doc.line(10,280,doc.internal.pageSize.width - 15, 280);
              doc.setFontSize(9);
              doc.text('SmartTag System | Page: '+ String(i)+ ' | User: '+ this.user+' | Print on: '+ (new Date).toLocaleString(),10,287);
            }

      doc.save('offStand.pdf');
      }))
    
  }

  printOffStandDetails(){
    this.reportService.getOffStandReports(this.factoryCode,this.datePipe.transform(new Date(this.fromDate),"yyyy-MM-dd"),'Detail')
    .subscribe((resList:any)=>{

      const doc = new jsPDF('l','px','a3');

        doc.setFontSize(16);
    doc.text(this.factoryName.toString(), 10, 10);
    doc.setFontSize(12);
    doc.text(
      'Off-stand detail by hour on : ' + (new Date(this.fromDate)).toDateString(),
      10,
      20,
    );
  
    const headers = [['EffectedTo', 'cJob_Start_Time', 'cJob_End_Time','bRequestCancel','JobResponsible','cOffstandardGroup','cFtyCd','hrs1','hrs2','hrs3','hrs4','hrs5','hrs6','hrs7','hrs8','hrs9','hrs10','offstdMinutes']];
  
        var result:any = [];
  
         resList.forEach((element:any)=>{
      let data = [element['EffectedTo']==null?'':this.datePipe.transform(new Date(element['EffectedTo']), 'dd/MM/yyyy HH:mm','UTC'), 
      element['cJob_Start_Time']==null?'':this.datePipe.transform(new Date(element['cJob_Start_Time']), 'dd/MM/yyyy HH:mm','UTC'),
      element['cJob_End_Time'],element['bRequestCancel'],
      element['JobResponsible'],element['cOffstandardGroup'],element['cFtyCd'],element['hrs1'],element['hrs2'],element['hrs3'],
      element['hrs4'],element['hrs5'],element['hrs6'],element['hrs7'],element['hrs8'],element['hrs9'],element['hrs10'],element['offstdMinutes']
      ];
          result.push(Object.assign({}, data));
    })
  
      autoTable(doc, {
      head: headers,
      body: result,
      startY: 30, // Adjust the `startY` position as needed.
    });

          //footer
          const pageCount = doc.internal.pages.length-1;
          for (var i = 1; i <= pageCount; i++) {
            doc.setPage(i)
            doc.line(10,doc.internal.pageSize.height-15,doc.internal.pageSize.width - 15, doc.internal.pageSize.height-15);
            doc.setFontSize(9);
            doc.text('SmartTag System | Page: '+ String(i)+ ' | User: '+ this.user+' | Print on: '+ (new Date).toLocaleString(),10,doc.internal.pageSize.height-8);
          }
  
    doc.save('offStandDetails.pdf');
  
    });  
}

printOffStandSummeryByLine(){

  this.reportService.getOffStandByLineReports(this.factoryCode,this.datePipe.transform(new Date(this.fromDate),"yyyy-MM-dd"),'SUMMARY')
  .subscribe((resList:any)=>{
    const keys = Object.keys(resList[0]);
    const doc = new jsPDF();

      doc.setFontSize(16);
  doc.text(this.factoryName.toString(), 10, 10);
  doc.setFontSize(12);
  doc.text(
    'Off-stand summery by Line on : ' + (new Date(this.fromDate)).toDateString(),
    10,
    20,
  );

  // Create a table using `jspdf-autotable`.
  var hdlist: string[] =[];
  keys.forEach(columns=>{
    hdlist.push(columns);
  })
  const headers = [hdlist];
  var result:any = [];
  resList.forEach((element:any)=>{
    result.push(Object.assign({}, Object.values(element)));
  })

    autoTable(doc, {
    head: headers,
    body: result,
    startY: 30, // Adjust the `startY` position as needed.
  });

        //footer
        const pageCount = doc.internal.pages.length-1;
        for (var i = 1; i <= pageCount; i++) {
          doc.setPage(i)
          doc.line(10,doc.internal.pageSize.height-15,doc.internal.pageSize.width - 15, doc.internal.pageSize.height-15);
          doc.setFontSize(9);
          doc.text('SmartTag System | Page: '+ String(i)+ ' | User: '+ this.user+' | Print on: '+ (new Date).toLocaleString(),10,doc.internal.pageSize.height-8);
        }

  doc.save('offStandSummary.pdf');

  });

}

printOffStandDetailByLine(){

  this.reportService.getOffStandByLineReports(this.factoryCode,this.datePipe.transform(new Date(this.fromDate),"yyyy-MM-dd"),'Detail')
  .subscribe((resList:any)=>{
    const keys = Object.keys(resList[0]);
    const doc = new jsPDF('l');

      doc.setFontSize(16);
  doc.text(this.factoryName.toString(), 10, 10);
  doc.setFontSize(12);
  doc.text(
    'Off-stand details by Line on : ' + (new Date(this.fromDate)).toDateString(),
    10,
    20,
  );

  const headers = [['Effected', 'Job Start', 'Job End','Cancel','Responsible','OffstandardGroup','Factory','offstdMinutes']];
  
        var result:any = [];
  
         resList.forEach((element:any)=>{

      let data = [element['EffectedTo']==null?'':this.datePipe.transform(new Date(element['EffectedTo']), 'dd/MM/yyyy HH:mm','UTC'), 
      element['cJob_Start_Time']==null?'':this.datePipe.transform(new Date(element['cJob_Start_Time']), 'dd/MM/yyyy HH:mm','UTC'),
      element['cJob_End_Time'],element['bRequestCancel'],
      element['JobResponsible'],element['cOffstandardGroup'],element['cFtyCd'],element['offstdMinutes']
      ];
          result.push(Object.assign({}, data));
    })

    autoTable(doc, {
    head: headers,
    body: result,
    startY: 30, // Adjust the `startY` position as needed.
  });

        //footer
        const pageCount = doc.internal.pages.length-1;
        for (var i = 1; i <= pageCount; i++) {
          doc.setPage(i)
          doc.line(10,doc.internal.pageSize.height-15,doc.internal.pageSize.width - 15, doc.internal.pageSize.height-15);
          doc.setFontSize(9);
          doc.text('SmartTag System | Page: '+ String(i)+ ' | User: '+ this.user+' | Print on: '+ (new Date).toLocaleString(),10,doc.internal.pageSize.height-8);
        }

  doc.save('offStandDetails.pdf');

  });

}

  printPendingBundle(style: string){
    this.reportService.getPendingBundleReports(style)
  .subscribe((resList:any)=>{
    console.log(resList);
  //   const keys = Object.keys(resList[0]);
    const doc = new jsPDF('l');

      doc.setFontSize(16);
    doc.text(this.factoryName.toString(), 10, 10);
    doc.setFontSize(12);
    doc.text(
      'Pending Bundles : '+style,
      10,
      20,
    );

    const headers = [['Bundle No', 'Section', 'Operation','CutNo','LayNo','Color','Shade','Qty']];
  
        var result:any = [];
  
         resList.forEach((element:any)=>{

      let data = [element['nBgbundle_nbr'], 
      element['CurrentLine'],
      element['CurrentJob'],element['cCutNo'],
      element['cLayNo'],element['cBColor'],element['cBShade'],element['nBQty']
      ];
          result.push(Object.assign({}, data));
    })

    autoTable(doc, {
    head: headers,
    body: result,
    startY: 30, // Adjust the `startY` position as needed.
  });

        //footer
        const pageCount = doc.internal.pages.length-1;
        for (var i = 1; i <= pageCount; i++) {
          doc.setPage(i)
          doc.line(10,doc.internal.pageSize.height - 15,doc.internal.pageSize.width - 15, doc.internal.pageSize.height - 15);
          doc.setFontSize(9);
          doc.text('SmartTag System | Page: '+ String(i)+ ' | User: '+ this.user+' | Print on: '+ (new Date).toLocaleString(),10,doc.internal.pageSize.height - 10);
        }

  doc.save('pending_bundles_'+style+'.pdf');

  });
  }

  printClockDetails(){
      if(this.fromDate > this.toDate){
        this.notification.openSnackBar('From Date should less thann or equal to To Date');
      }

      else {
        
        this.EmployeeCloclData$ = this.reportService.getEmployeeClockData(this.datePipe.transform(new Date(this.fromDate),"yyyy-MM-dd"),this.datePipe.transform(new Date(this.toDate),"yyyy-MM-dd"),this.selectedLine);
  
        this.EmployeeCloclData$.subscribe(((elem)=>{
        this.clockData = elem;

        const doc = new jsPDF();
  
        // Add content to the PDF.
        doc.setFontSize(16);
        doc.text(this.factoryName.toString(), 10, 10);
        doc.setFontSize(12);
        doc.text(
          'Employee Clock Data - From '+ (new Date(this.fromDate)).toDateString()+' To '+(new Date(this.toDate)).toDateString(),
          10,
          20,
        );

        doc.setFontSize(10);
        doc.text(
          'Summary',
          10,
          40,
        );
        //summey data

        const headerSum = [['Team','HELPER','LAYERS','MACHINE OPERATOR','PRESSER','QUALITY CONTROLLER','SUPERVISOR HELPER','Total']];

        const group = this.clockData.reduce((acc: any, curr) => {
          let key = curr.nLineID;
          if (!acc[key]) {
            acc[key] = [];
          }
          acc[key].push(curr);
          return acc;
        }, {});

        this.lineWiseClock = Object.keys(group ).map(key => ({
          line: key,
          clockData: group[key]
        }));

        // console.log(this.lineWiseClock);
        var resultsum:any = [];
        this.lineWiseClock.forEach(elmSum=>{
          const opeations = elmSum.clockData.reduce((acc: any, curr: any) => {
            let key = curr.Designation ;
            if (!acc[key]) {
              acc[key] = [];
            }
            acc[key].push(curr);
            return acc;
          }, {});
          // console.log(opeations);
          this.groupeByOperations = Object.keys(opeations ).map(key => ({
            operation: key,
            clockData: opeations[key]
          }));
          // console.log(this.groupeByOperations.filter(x=>x.operation== 'MACHINE OPERATOR')[0]['clockData'].length);
          // console.log(this.groupeByOperations[0]['operation']);
          let sumData = [elmSum.line,
            this.groupeByOperations.filter(x=>x.operation== 'HELPER').length>0? this.groupeByOperations.filter(x=>x.operation== 'HELPER')[0]['clockData'].length: 0,
            this.groupeByOperations.filter(x=>x.operation== 'LAYERS').length>0? this.groupeByOperations.filter(x=>x.operation== 'LAYERS')[0]['clockData'].length: 0,
            this.groupeByOperations.filter(x=>x.operation== 'MACHINE OPERATOR').length>0? this.groupeByOperations.filter(x=>x.operation== 'MACHINE OPERATOR')[0]['clockData'].length: 0,
            this.groupeByOperations.filter(x=>x.operation== 'PRESSER').length>0? this.groupeByOperations.filter(x=>x.operation== 'PRESSER')[0]['clockData'].length: 0,
            this.groupeByOperations.filter(x=>x.operation== 'QUALITY CONTROLLER').length>0? this.groupeByOperations.filter(x=>x.operation== 'QUALITY CONTROLLER')[0]['clockData'].length: 0,
            this.groupeByOperations.filter(x=>x.operation== 'SUPERVISOR HELPER').length>0? this.groupeByOperations.filter(x=>x.operation== 'SUPERVISOR HELPER')[0]['clockData'].length: 0,
            elmSum.clockData.length];
          resultsum.push(Object.assign({}, sumData));
          
        });

        const groupTTL = this.clockData.reduce((acc: any, curr) => {
          let key = curr.Designation;
          if (!acc[key]) {
            acc[key] = [];
          }
          acc[key].push(curr);
          return acc;
        }, {});

        this.groupeByOperations = Object.keys(groupTTL ).map(key => ({
          operation: key,
          clockData: groupTTL[key]
        }));

        let sumData = ['Total',
          this.groupeByOperations.filter(x=>x.operation== 'HELPER').length>0? this.groupeByOperations.filter(x=>x.operation== 'HELPER')[0]['clockData'].length: 0,
          this.groupeByOperations.filter(x=>x.operation== 'LAYERS').length>0? this.groupeByOperations.filter(x=>x.operation== 'LAYERS')[0]['clockData'].length: 0,
          this.groupeByOperations.filter(x=>x.operation== 'MACHINE OPERATOR').length>0? this.groupeByOperations.filter(x=>x.operation== 'MACHINE OPERATOR')[0]['clockData'].length: 0,
          this.groupeByOperations.filter(x=>x.operation== 'PRESSER').length>0? this.groupeByOperations.filter(x=>x.operation== 'PRESSER')[0]['clockData'].length: 0,
          this.groupeByOperations.filter(x=>x.operation== 'QUALITY CONTROLLER').length>0? this.groupeByOperations.filter(x=>x.operation== 'QUALITY CONTROLLER')[0]['clockData'].length: 0,
          this.groupeByOperations.filter(x=>x.operation== 'SUPERVISOR HELPER').length>0? this.groupeByOperations.filter(x=>x.operation== 'SUPERVISOR HELPER')[0]['clockData'].length: 0,
          this.clockData.length];
        resultsum.push(Object.assign({}, sumData));

        autoTable(doc, {
          head: headerSum,
          body: resultsum,
          startY: 50, // Adjust the `startY` position as needed.
          styles:{
            fontSize: 8,
          },
        });
        
  
        // Create a table using `jspdf-autotable`.
        const headers = [['Emp No', 'Line Id', 'Name','Designation','Clock In', 'Clock Out', 'Terminal Id']];
  
        var result:any = [];
        
  
        this.clockData.forEach(element => {

          let data = [element.Emp_ID, element.nLineID, element.Name, element.Designation, 
            this.datePipe.transform(element.Clock_In_Time, 'short'), this.datePipe.transform(element.Clock_Out_Time, 'short'), element.TerminalNo];
          result.push(Object.assign({}, data));
          
        });
  
        // let data = ['Total', '','','',qty.toString()];
        // result.push(Object.assign({}, this.clockData));
        doc.setFontSize(10);
        doc.text(
          'Detail',
          10,
          120,
        );
        autoTable(doc, {
          head: headers,
          body: result,
          startY: 130, // Adjust the `startY` position as needed.
          styles:{
            fontSize: 6,
          },
        });
  
        //footer
        const pageCount = doc.internal.pages.length-1;
        for (var i = 1; i <= pageCount; i++) {
          doc.setPage(i)
          doc.line(10,280,doc.internal.pageSize.width - 15, 280);
          doc.setFontSize(9);
          doc.text('SmartTag System | Page: '+ String(i)+ ' | User: '+ this.user+' | Print on: '+ (new Date).toLocaleString(),10,287);
          // doc.text('SmartTag System',10,287);
          // doc.text('Page ' + String(i) , doc.internal.pageSize.width / 2, 287, {
          //   align: 'center'
          // });
          // doc.text('User: '+ this.user+'   Print on: '+ (new Date).toLocaleString(),doc.internal.pageSize.width,287,{align: 'right'});
        }
  
        doc.save('EmployeeClockData.pdf');
        
      }))
      }
  
  }

  //Excel
  printReportExcel(type: string){
    switch(type){
      case "1":
          this.printSummeryExcelReport();
          break;       
      case "2":
        {
          this.printSizeExcelReport()
          break;
        }
        case "3":
          {
            this.printSShadeExcelReport();
            break;
          } 
      default:{
        this.notification.openSnackBar('Select Report Type.');
        break;
      }
    }
  }

  printSummeryExcelReport(){
    if(this.fromDate > this.toDate){
      this.notification.openSnackBar('From Date should less thann or equal to To Date');
    }
    else if(this.operationType == "None" || this.operationType == ''){
      this.notification.openSnackBar('Select Operation Type');
    }
    else{
      this.SummeryProduction$ = this.reportService.getSummeryReports(new Date(this.fromDate),new Date(this.toDate), this.operationType,this.factoryCode,this.factoryCode);

      this.SummeryProduction$.subscribe(((elem)=>{
      this.summeryData = elem;
      const title = 'export-excel';
      const fileName = 'ExportExce.xlsx';
      // exportexcel(): void {
        /* pass here the table id */
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(elem);
        /* generate workbook and add the worksheet */
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
        /* save to file */
        XLSX.writeFile(wb, fileName);
    
      }))
    }
  }

  printSizeExcelReport(){
    if(this.fromDate > this.toDate){
      this.notification.openSnackBar('From Date should less thann or equal to To Date');
    }
    else if(this.operationType == "None" || this.operationType == ''){
      this.notification.openSnackBar('Select Operation Type');
    }
    else{
      this.SummeryProduction$ = this.reportService.getSizeReports(new Date(this.fromDate),new Date(this.toDate), this.operationType,this.factoryCode,this.factoryCode);

      this.SummeryProduction$.subscribe(((elem)=>{
      this.summeryData = elem;
      const title = 'export-excel';
      const fileName = 'ExportExce.xlsx';
      // exportexcel(): void {
        /* pass here the table id */
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(elem);
        /* generate workbook and add the worksheet */
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
        /* save to file */
        XLSX.writeFile(wb, fileName);
    

      }));
    }
  }

  printSShadeExcelReport(){
    if(this.fromDate > this.toDate){
      this.notification.openSnackBar('From Date should less thann or equal to To Date');
    }
    else if(this.operationType == "None" || this.operationType == ''){
      this.notification.openSnackBar('Select Operation Type');
    }
    else{
      this.SummeryProduction$ = this.reportService.getShadeReports(new Date(this.fromDate),new Date(this.toDate), this.operationType,this.factoryCode,this.factoryCode);

      this.SummeryProduction$.subscribe(((elem)=>{
      this.summeryData = elem;

      const title = 'export-excel';
      const fileName = 'ExportExce.xlsx';
      // exportexcel(): void {
        /* pass here the table id */
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(elem);
        /* generate workbook and add the worksheet */
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
        /* save to file */
        XLSX.writeFile(wb, fileName);
    
      }))
    }
  }
}
