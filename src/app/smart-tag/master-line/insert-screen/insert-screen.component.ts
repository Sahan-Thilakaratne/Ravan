import { Component, Input, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';

import { NotificationService } from 'src/app/core/services/notification.service';
import { MasterLine,  MasterLineInsert } from 'src/app/shared/smarttag-models';
import { MasterLineService } from 'src/app/smart-tag-services/master-line.service';

@Component({
  selector: 'app-insert-screen',
  templateUrl: './insert-screen.component.html',
  styleUrls: ['./insert-screen.component.css']
})


export class InsertScreenComponent implements OnInit {

  nlineID:number=0;
  @Input() cERP_Line:string="";
  @Input() cSection:string="";
  @Input() cFtyCD:string="";
  // @Input() cSmart_Line:string="";
  // @Input() cMechanicName:string="";
  // @Input() cSupervisorName:string = "";
  // @Input() cElectricianName:string="";
  // @Input() cGroupSMS:string="";


  // selectedSupervisor:MasterLineMSE= Object();
  // selectedElectrician:MasterLineMSE =Object();
  // selectedMechanic:MasterLineMSE = Object();
  selectedGroup:(any[] |null) = null;

  // mechanicList: Observable<MasterLineMSE[]> | undefined; 
  // supervisorList: Observable<MasterLineMSE[]> | undefined;
  // electricalList: any;
  groupSMSList:any;
  group = new FormControl<any[]>([]);
  public userfty:string="";

  constructor(private api:MasterLineService,private notification:NotificationService) { }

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
    // this.mechanicList=this.api.getMechanic(); 
    // this.supervisorList=this.api.getSupervisor();
    // this.electricalList=this.api.getElectrician();
    this. fetchPersons();

    this.group.valueChanges.subscribe(value => {
      this.selectedGroup = value;
     });
  }

  fetchPersons() {
    this.api.getPersons().subscribe(data => {
      console.log(data)
      this.groupSMSList=data;
      console.log("groupSMSList",this.groupSMSList)
    }, error => {
      console.error('Error fetching mechanics:', error);
    });
  }
// 

  lineDetails:MasterLine[]=[];
  enteredline:any[]=[];

  line:MasterLineInsert = {
    Lineno: "",
    Fty: "",
    Description: "",
    // SupsrId: 0,
    // MechncId: 0,
    // ElectcnId: 0,
    Type: "C",
    lines:[]

  };
  
  inputMasterLine()
  {
    this.enteredline=[];

    this.line.Lineno=this.cERP_Line;
    this.line.Fty=this.userfty;
    this.line.Description=this.cSection;
    // this.line.SupsrId=this.selectedSupervisor.nUserID;
    // this.line.MechncId=this.selectedMechanic.nUserID;
    // this.line.ElectcnId=this.selectedElectrician.nUserID;
    this.line.Type;
    this.line.lines = this.selectedGroup===null ? [] : this.selectedGroup;
    
    //console.log(this.group,"group")//pass
    this.enteredline.push(this.line);
    
  }

  status: any;
  inline: string = "INLINE";
  outline: string = "OUTLINE";

  async sendLine() {
    this.api.checkExist(parseInt(this.line.Lineno), this.line.Fty).subscribe(res => {
      console.log("res", res);
      this.status = res[0].cStatusMsg;


      if (this.status === this.inline) {
        window.alert("This line is already exist. Please check your records.");
      } else if (this.status === this.outline) {
        this.api.inputMasterLine(this.enteredline).subscribe(result => {
          //console.log("Passsssss");
        });
      }
    });
  }

  //save button

  savebutton(){

    if (this.cERP_Line && this.cSection) {
      this.inputMasterLine();
      console.log(this.enteredline);
      this.sendLine();

      

    } else {
      
      if (!this.cERP_Line && !this.cSection) {
        this.notification.openSnackBar("Line number and Section name are required");
      } else if (!this.cERP_Line) {
        this.notification.openSnackBar("Line number is required");
      } else {
        this.notification.openSnackBar("Section name is required");
      }
    }
    console.log("close insert screen")    
  } 
  
}

