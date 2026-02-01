import { Component, OnInit } from '@angular/core';

import { MatTableDataSource } from '@angular/material/table';
import { StyleMasterService } from 'src/app/smart-tag-services/style-master.service';
import { Style} from 'src/app/shared/smarttag-models';

import { UpdateScreenComponent } from './update-screen/update-screen.component';
import { MatDialog } from '@angular/material/dialog';



export interface Styles{
  value:number;
  viewValue:string;
}
//
@Component({
  selector: 'app-style-master',
  templateUrl: './style-master.component.html',
  styleUrls: ['./style-master.component.css']
})

export class StyleMasterComponent implements OnInit {

  newNoOfTags:string='';
  dataSource:any;
  columns:string[]=[
    'editbtn',
    'cStyleNumber',
    'cTrackingNumber',
    'cOracleStyleName',
    'bWashYes',
    'nNoOfTag',
    'dSCreateDate',
    'cStatus',

  ];

  //create new row select
  rowselect:Style;
  public date :Date|null=null;
  constructor(private api:StyleMasterService,public dialog: MatDialog,) {
    this.rowselect=Object();
    
   }

  ngOnInit(): void {
    this.api.token=this.api.assignToken();
    this.getStyleMaster();
   }

  selectRowClick(row:Style){

    let dialogRef;

    dialogRef = this.dialog.open(UpdateScreenComponent,{disableClose:true,data:row}); 


  dialogRef.afterClosed().subscribe(result => {
    this.getStyleMaster()
  });

  }

  
  //get data
  getstyles:Style[]=[];

  async getStyleMaster(){
    this.api.getStyleMaster().subscribe(result=>{
      this.getstyles=result;
      console.log(result)
      this.dataSource=new MatTableDataSource(this.getstyles)
    })
  }
  //Filters
  styleNumberFilter(event:Event){
    const filterValue=(event.target as HTMLInputElement).value;
    this.dataSource.filterPredicate = (data: Style, filter: string) => {
      return data.cStyleNumber.toString().startsWith(filter);
     };
    
     this.dataSource.filter = filterValue;
    }
  
  trackingNumberFilter(event:Event){
    const filterValue=(event.target as HTMLInputElement).value;
    this.dataSource.filterPredicate = (data: Style, filter: string) => {
      return data.cTrackingNumber.toString().startsWith(filter);
     };
    
     this.dataSource.filter = filterValue;
    }
  
  oracleStyleNumberFilter(event:Event){
    const filterValue=(event.target as HTMLInputElement).value;
    this.dataSource.filterPredicate = (data: Style, filter: string) => {
      return data.cOracleStyleName.toString().startsWith(filter);
      };
    
      this.dataSource.filter = filterValue;
    }
  washStatusFilter(event:Event){
    const filterValue=(event.target as HTMLInputElement).value;
    this.dataSource.filterPredicate = (data: Style, filter: string) => {
      return data.bWashYes.toString().startsWith(filter);
      };
    
      this.dataSource.filter = filterValue;
    }
  noOfTagsFilter(event:Event){
    const filterValue=(event.target as HTMLInputElement).value;
    this.dataSource.filterPredicate = (data: Style, filter: string) => {
      return data.nNoOfTag.toString().startsWith(filter);
      };
    
      this.dataSource.filter = filterValue;
    }
  createDateFilter(event:Event){
    const filterValue=(event.target as HTMLInputElement).value;
    this.dataSource.filterPredicate = (data: Style, filter: string) => {
      return data.dSCreateDate.toString().startsWith(filter);
      };
    
      this.dataSource.filter = filterValue;
    }
  styleStatusIdFilter(event:Event){
    const filterValue=(event.target as HTMLInputElement).value;
    this.dataSource.filterPredicate = (data: Style, filter: string) => {
      return data.nStyleStatusID.toString().startsWith(filter);
      };
    
      this.dataSource.filter = filterValue;
    }



  }
