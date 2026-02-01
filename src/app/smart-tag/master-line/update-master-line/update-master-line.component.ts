import { Component, Inject, Input, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

import { Group, MasterLine, MasterLineApiCall} from 'src/app/shared/smarttag-models';
import { MasterLineService } from 'src/app/smart-tag-services/master-line.service';

@Component({
  selector: 'app-update-master-line',
  templateUrl: './update-master-line.component.html',
  styleUrls: ['./update-master-line.component.css']
})
export class UpdateMasterLineComponent implements OnInit {

  nlineID:number=0;
  @Input() cERP_Line:number=0;
  @Input() cSection:string="";
  @Input() cFtyCD:string="";
  @Input() cSmart_Line:string="";
  // @Input() cMechanicName:string="";
  // @Input() cSupervisorName:string = "";
  // @Input() cElectricianName:string="";
  @Input() cGroupSMS:string="";

  // selectedSupervisor:MasterLineMSE= Object();
  // selectedElectrician:MasterLineMSE =Object();
  // selectedMechanic:MasterLineMSE = Object();
  selectedGroup:(any[] |null) = null;

  // mechanicList: Observable<MasterLineMSE[]> | undefined;
  // supervisorList: Observable<MasterLineMSE[]> | undefined;
  // electricianList:any;
  group = new FormControl<Group[]>([]);
  groupSMSList:Group[]=[];
  

  selectline:any[]=[];

  public userfty:string="";
  constructor(
    @Inject(MAT_DIALOG_DATA) public data:MasterLine,
    private api:MasterLineService,
  ) { }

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
    //console.log(this.data,"loading data");
    this.selectRow=this.data;
    this.displayselectedRow();
    // this.mechanicList=this.api.getMechanic();
    // this.supervisorList=this.api.getSupervisor();
    // this.electricianList=this.api.getElectrician();
    this.fetchPersons(this.selectRow.nLineID);

    this.group.valueChanges.subscribe(value => {
     this.selectedGroup = value;
    });
    // console.log("line id:",this.nlineID);
   
  }

  setInitialSelection() {
    const selectedGroups = this.groupSMSList.filter((group: Group) => group.bAsn === 1);
    this.group.setValue(selectedGroups);
  }

  fetchPersons(nLineID: number) {
    this.api.updatePersons(nLineID).subscribe((data) => {
        console.log(data);
       //this.setInitialSelection();
        this.groupSMSList = data as Group[];
        this.setInitialSelection();
      },
      error => {
        console.error('Error fetching persons:', error);
      }
    );
  }

  line:MasterLineApiCall = {
    LineID:0,
    Lineno: 0,
    Fty: "",
    Description: "",
    SmartLine:"",
    // SupsrId: 0,
    // MechncId: 0,
    // ElectcnId: 0,
    Type: "U",
    lines:[]

  };

  updatelines(){
    this.selectline=[];

  
    
    this.line.LineID=this.selectRow.nLineID;
    this.line.Lineno=this.selectRow.cERP_Line;
    this.line.Fty=this.userfty;
    this.line.Description=this.selectRow.cSectionName;
    this.line.SmartLine=this.selectRow.cSmart_Line;
    // this.line.SupsrId=this.selectedSupervisor.nUserID;
    // this.line.MechncId=this.selectedMechanic.nUserID;
    // this.line.ElectcnId=this.selectedElectrician.nUserID;
    this.line.Type;
    this.line.lines = this.selectedGroup===null ? [] : this.selectedGroup;  
    
    
    console.log(this.group,"group")//pass
    this.selectline.push(this.line);
    
  }

  async sendStyles() {
    // select=this.selectline;
    
    this.api.updateMasterLine(this.selectline).subscribe(result=>{
      //console.log("Passsssss")
    })
}
  updatebutton(){
    this.updatelines();
    console.log(this.selectline)
    this.sendStyles();
    console.log("Close update screen");
  }

  selectRow:MasterLine=Object();
  displayselectedRow(){
    console.log(this.selectRow)
    this.nlineID=this.selectRow.nLineID;
    this.cERP_Line=this.selectRow.cERP_Line;
    this.cSection=this.selectRow.cSectionName;
    this.cFtyCD=this.selectRow.cFtyCD;
    this.cSmart_Line=this.selectRow.cSmart_Line;
    // this.cMechanicName=this.selectRow.cMecName;
    // this.cSupervisorName=this.selectRow.cSupName;
    // this.cElectricianName=this.selectRow.cElecName;
   
  }

  
  
}
