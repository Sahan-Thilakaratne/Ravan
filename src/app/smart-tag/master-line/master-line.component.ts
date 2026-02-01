import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';

import { MasterLine } from 'src/app/shared/smarttag-models';
import { MasterLineService } from 'src/app/smart-tag-services/master-line.service';
import { InsertScreenComponent } from './insert-screen/insert-screen.component';
import { UpdateMasterLineComponent } from './update-master-line/update-master-line.component';


@Component({
  selector: 'app-master-line',
  templateUrl: './master-line.component.html',
  styleUrls: ['./master-line.component.css']
})
export class MasterLineComponent implements OnInit {

  public userfty:string="";
  constructor(private api:MasterLineService,public dialog:MatDialog) { }

  ngOnInit(): void {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        const user = JSON.parse(currentUser);
        this.userfty = user.FactoryCode;
        
        console.log("Userfty:", this.userfty);
    } else {
        console.error('No userfty found');
    }

    this.api.token=this.api.assignToken();
    this.getMasterLineMethod(); //call table data
  }

  dataSource:any;
  columns:string[]=[
    'cFtyCD',
    'cSectionName',
    'nSupervisorID',
    'nMechnicName',
    'cElecName',
    'cGroupSMS'
  ];

  //add btn
  addbutton(){

    let dialogRef;
  
    dialogRef = this.dialog.open(InsertScreenComponent,{disableClose:true,width:'auto',height:'auto'});
    console.log("Open insert screen") 
  
    dialogRef.afterClosed().subscribe(result => {
      this.getMasterLineMethod()
    });
  }

  
  //get Smart_Lines table
  getMasterLines:MasterLine[]=[];

  async getMasterLineMethod(){
    this.api.getMasterLine(this.userfty).subscribe(result=>{
      this.getMasterLines=result;
      console.log(result)
      this.dataSource=new MatTableDataSource(this.getMasterLines) //can ue result
      
    })
  }

  formatNames(names: string): string {
    return names?.replace(/;/g, '<br>');
  }
  
  selectRowClick(row:MasterLine){

    let dialogRef;

    dialogRef = this.dialog.open(UpdateMasterLineComponent,{disableClose:true,data:row}); 

    console.log("Open Update screen")
    dialogRef.afterClosed().subscribe(result => {
      this.getMasterLineMethod()
    });

  }

  //filters
  sectionNameFilter(event:Event){
  
    const filterValue=(event.target as HTMLInputElement).value;
    this.dataSource.filterPredicate=(data:MasterLine,filter:string)=>{
      return data.cSectionName.toString().startsWith(filter);
    };
    this.dataSource.filter=filterValue;
  }

  fctyCDFilter(event:Event){
  
    const filterValue=(event.target as HTMLInputElement).value;
    this.dataSource.filterPredicate=(data:MasterLine,filter:string)=>{
      return data.cFtyCD.toString().startsWith(filter);
    };
    this.dataSource.filter=filterValue;
  }

  mechanicFilter(event:Event){
  
    const filterValue=(event.target as HTMLInputElement).value;
    this.dataSource.filterPredicate=(data:MasterLine,filter:string)=>{
      return data.cMecName.toString().startsWith(filter);
    };
    this.dataSource.filter=filterValue;
  }

  electiricianFilter(event:Event){
    const filterValue=(event.target as HTMLInputElement).value;
    this.dataSource.filterPredicate=(data:MasterLine,filter:string)=>{
     return data.cElecName.toString().startsWith(filter);
    };
    this.dataSource.filter=filterValue;
  }

  supervisorFilter(event:Event){
  
    const filterValue=(event.target as HTMLInputElement).value;
    this.dataSource.filterPredicate=(data:MasterLine,filter:string)=>{
      return data.cSupName.toString().startsWith(filter);
    };
    this.dataSource.filter=filterValue;
  }

  groupSMSFilter(event:Event){

    const filterValue=(event.target as HTMLInputElement).value;
    this.dataSource.filterPredicate=(data:MasterLine,filter:string)=>{
      return data.cSupName.toString().startsWith(filter); //groupsms
    };
    this.dataSource.filter=filterValue;
  }


}

