import { Component, Inject, Input, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Styles } from '../style-master.component';
import { Style } from 'src/app/shared/smarttag-models';
import { StyleMasterService } from 'src/app/smart-tag-services/style-master.service';



import { NotificationService } from 'src/app/core/services/notification.service';



@Component({
  selector: 'app-update-screen',
  templateUrl: './update-screen.component.html',
  styleUrls: ['./update-screen.component.css']
})

export class UpdateScreenComponent implements OnInit {
  //
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: Style,
    private api: StyleMasterService,
    private notification:NotificationService
  ) { }
  //
  isDisabled: boolean = true;

  @Input() cStyleNumber: string = "";
  @Input() cTrackingNumber: string = "";
  @Input() cOracleStyleName: string = "";
  @Input() bWashYes: string = "";
  @Input() dSCreateDate: Date | null = null;
  @Input() nNoOfTag: number = 0;
  @Input() cStatusPass: number = -1;
  cStatus:string="";

  // @Input() selectedStatus:Styles=Object();
  //
  ngOnInit(): void {
    this.api.token=this.api.assignToken();
    console.log(this.data)
    this.selectRow = this.data;
    this.displayselectedRow();

  }
  //select option

  stylecode: string = '';
  selectedValue: string = '';

  styles: Styles[] = [
    { value: 1, viewValue: 'NORMAL' },
    { value: 2, viewValue: 'COMPLETE' },
    { value: 3, viewValue: 'CANCEL' }
  ];

  async sendStyles(style:string,nooftags:number,status:number) {
    //console.log("status ",status)//pass
    
    if(nooftags>0){
      this.api.updateStyleMaster(style,nooftags,status).subscribe(result=>{
        
      })

    }
    else{
      this.notification.openSnackBar('No Of Tags can not be 0')
    }
    
  }

  selectstyle:any[]=[];
  updateStyles(){
    this.selectstyle=[]
    let currentElement:Style=Object();
    let styleObj={
      NoOfTags:0,
      StyleStatusID:0,//StyleStatusID='';
    }
    //console.log("cStatusPass:",this.cStatusPass)
    styleObj.NoOfTags=this.nNoOfTag;
    // styleObj.StyleStatusID=this.styleStatusIDconditionConvert(this.cStatusPass);
    styleObj.StyleStatusID=this.cStatusPass;

    this.selectstyle.push(styleObj);
    console.log("tags:",styleObj.NoOfTags,"status:",styleObj.StyleStatusID)//undefined
    this.sendStyles(this.cStyleNumber,styleObj.NoOfTags,styleObj.StyleStatusID);
  }
 
  updatebtn()
  {
    this.updateStyles();
    // this.sendStyles(this.cStyleNumber,this.nNoOfTag,this.cStatus);
    //this.selectRow.cStatus;
  }

  selectRow: Style = Object();

  displayselectedRow() {
    console.log(this.selectRow)
    this.cStyleNumber = this.selectRow.cStyleNumber;
    this.cTrackingNumber = this.selectRow.cTrackingNumber;
    this.cOracleStyleName = this.selectRow.cOracleStyleName;
    this.bWashYes = this.selectRow.bWashYes;
    this.dSCreateDate = this.selectRow.dSCreateDate;
    this.nNoOfTag = this.selectRow.nNoOfTag;
    this.cStatus = this.selectRow.cStatus;
    this.cStatusPass = this.returnStatusID(this.selectRow.cStatus)
  }


  returnStatusID(status:string){
    //console.log("status:",status)
    let s = 0;

    if (status.trim().toUpperCase() === "NORMAL") {
      s = 1;
    } else if (status.trim().toUpperCase() === "COMPLETE") {
      s = 2;
    } else if (status.trim().toUpperCase() === "CANCEL") {
      s = 3;
    } else {
      s = 0;
    }

    //console.log("s:",s)
    return s;

  }

 
}

