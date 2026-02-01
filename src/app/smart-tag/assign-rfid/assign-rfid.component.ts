import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostListener, Inject, Input, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { AssignedRFID, FoundRFIDBundle, PrintInput, RFIDAssignedBundle, ScannedRFIDs, SelectedCutLayerToCreateRfid } from 'src/app/shared/smarttag-models';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { NotificationService } from 'src/app/core/services/notification.service';
import { BundleGenerationService } from 'src/app/smart-tag-services/bundle-generation.service';
import { MatTableDataSource } from '@angular/material/table';
import { BreakpointObserver } from '@angular/cdk/layout';
import { ViewRFIDInfoComponent } from '../view-rfid-info/view-rfid-info.component';
import { PrintingService } from 'src/app/smart-tag-services/printing.service';

@Component({
  selector: 'app-assign-rfid',
  templateUrl: './assign-rfid.component.html',
  styleUrls: ['../pending-bundles/pending-bundles.component.css','./assign-rfid.component.css'],
  encapsulation: ViewEncapsulation.Emulated
})

export class AssignRfidComponent implements OnInit, AfterViewInit {

  @ViewChild('rfidInput') rfidInput: ElementRef= Object();
  @ViewChild('clsbtn') clsbtn: ElementRef= Object();

  @HostListener("document:click", ["$event"])
  onClick(event: MouseEvent): void {


    if(!this.filterEnabled && !this.checkRfidPopupOpened){
      this.focusRFIDInput(Object())  
    }
   // Focus on RFID input field when document is clicked
  }


  filterEnabled:boolean = false;
  filterText = "Table Filter Disabled";
  isFocused:boolean = false;

  tagSerial: number = 1;
  cutNumber: string = "";
  bundleNumber: number = 0;
  rfidNumber: string = "";
  layNumber: string = "";
  currentTag: number = 0;
  bundleCountToBeAssign:number = 0;
  progress = 0;
  remainBundles=0;
  printEachChecked = false;
  isDialogBoxClosed = false;

  checkRfidPopupOpened:boolean = false;
  // cursors
  display_current_index:number = 0;
  pushed_current_index:number = 0;

  currentLayer:SelectedCutLayerToCreateRfid= Object();
  assignedList:RFIDAssignedBundle[]=[];
  public assignedRFIDsForCurrentbndl:AssignedRFID[]=[];
  public printAllLablesArr:AssignedRFID[]=[];
  public testPrint:any[]=[];
  public testPrint2: any[]=[];
  public fty: string = ''


  constructor(@Inject(MAT_DIALOG_DATA) public data:SelectedCutLayerToCreateRfid[],
   private notification:NotificationService,private api:BundleGenerationService,
   private cdr: ChangeDetectorRef,public dialog:MatDialog,private breakpointObserver: BreakpointObserver, private printApi: PrintingService
  ) { }

  ngOnInit(): void {

    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        const user = JSON.parse(currentUser);
        this.fty = user.FactoryCode;
        
    } else {
        console.error('No fty found in localStorage');
    }
    

    this.api.assignToken();
    this.display_current_index = 0;
    this.pushed_current_index = 0;
    this.bundleCountToBeAssign = this.data.length;
    this.displayCurrentLayer(0)


  }

  ngOnDestroy(): void {
    

  }


  checkTableFilterIsOn():void{

    if(!this.filterEnabled){
      this.notification.openWarningSnackBar('Table filter turned off. If filter is enabled rfid autofocus will be discouraged')
    }

  }


  ngAfterViewInit() {
    // Automatically focus on the input field when the dialog opens
    this.focusRFIDInput(Object());
    //this.clsbtn._disabled = true;
    this.remainBundles = this.bundleCountToBeAssign;
    
  }

  focusRFIDInput(event:any){
    this.rfidInput.nativeElement.focus();
  }

  assignRFIDForCurrentBundle(bundleNumber:number,RFIDnumber:string,bundleQTY:number,tagSerial:number,styleCode:number
    ,Color:string,  CutFty:string,Year:string,LayNo:string,CutNo:string
  ){


    this.assignedRFIDsForCurrentbndl.push({"cBColor":Color,"cCutFty":CutFty,"cLayNo":LayNo,"cStyleNumber":styleCode,"nBgnmber":bundleNumber,
      "cYear":Year,"nTagSerial":tagSerial,"cRFIDnumber":RFIDnumber,"nBTQty":bundleQTY,"cCutNo":CutNo})

    this.printAllLablesArr.push({"cBColor":Color,"cCutFty":CutFty,"cLayNo":LayNo,"cStyleNumber":styleCode,"nBgnmber":bundleNumber,
        "cYear":Year,"nTagSerial":tagSerial,"cRFIDnumber":RFIDnumber,"nBTQty":bundleQTY,"cCutNo":CutNo})


        this.testPrint.push({"cBColor":Color,"cCutFty":CutFty,"cLayNo":LayNo,"cStyleNumber":styleCode,"nBgnmber":bundleNumber,
          "cYear":Year,"nTagSerial":tagSerial,"cRFIDnumber":RFIDnumber,"nBTQty":bundleQTY,"cCutNo":CutNo})

          this.testPrint2.push({"cBColor":Color,"cCutFty":CutFty,"cLayNo":LayNo,"cStyleNumber":styleCode,"nBgnmber":bundleNumber,
            "cYear":Year,"nTagSerial":tagSerial,"cRFIDnumber":RFIDnumber,"nBTQty":bundleQTY,"cCutNo":CutNo})
     

  }



  
  

  toggleChangeText(){
    if(!this.filterEnabled){
      this.filterText = "Table Filter Disabled";
    }
    else{
      this.filterText = "Table Filter Enabled";
    }
  }

  onPrintEachToggle(event:any){
    this.printEachChecked = !this.printEachChecked;
  }

  // onchange for toggle
  onToggleChange(event: any) {
    if(!this.filterEnabled){
      this.focusRFIDInput(Object());
      this.notification.openWarningSnackBar('Table filter turned off')

    }
    else{
      this.notification.openSnackBar('Table filter turned on')
    }

   this.toggleChangeText()
  }

  toggleButton(){
    this.filterEnabled = !this.filterEnabled ;
    this.toggleChangeText();
  }

  // initiate print each logic get the array assignedRFIDsForCurrentbndl
  printEach(){

    if(this.printEachChecked){
      
        this.print();
    }

  }
 

  // add scanned rfid to the list to be sent to the backend
  assignRFID(bundleNumber:number,RFIDnumber:string,bundleQTY:number,tagSerial:number,styleCode:number){
    
    this.assignedList.push({
      "nBundleNumber":bundleNumber,
      "cRFIDnumber":RFIDnumber,
      "nBundleQty" : bundleQTY,
      "nTagSerial":tagSerial,
      "nStyleCD":styleCode
    })


     // send data to the backend
     this.sendRFIDList(this.assignedList).then(result=>{
  
      // reset all data for the new bundle if the post is succeed
      this.rfidNumber = "";
      this.assignedList = []
      

      }).catch(error=>{

      // reset the current tag and other field on the form if the post is failed
      this.displayCurrentLayer(this.display_current_index)
      this.rfidNumber = "";
      this.assignedList = []

      })

  }

  async sendRFIDList(list:RFIDAssignedBundle[]){


    return new Promise((resolve, reject) => {

    this.api.postAssignedRFIDList(list).subscribe({
      next: (value:any) => {
        resolve(value);
      },
      error: (error) => {
        reject(new Error('server error or network error')); 
      },

    });

  });

  }


  // validate the rfid number
  async validateRFIDAPI(rfid:string):Promise<FoundRFIDBundle[]>{

    return new Promise((resolve, reject) => {

      let result:FoundRFIDBundle[];

      this.api.validateRFIDNumber(rfid,'NO').subscribe({
        
        next: (value: FoundRFIDBundle[]) => {
          result = value
          if(result.length>0){
            reject(new Error('RFID card is already assigned')); 
            
          }
          else{
            resolve(result);
          }
          
        },
        error: (error) => {
          result = [];
          reject(new Error('RFID card is already assigned')); 
        },
  
      });

    });

  }

  calculateProgress(){
    let ratio = (this.display_current_index/this.bundleCountToBeAssign-1);
    this.remainBundles = this.bundleCountToBeAssign - (this.display_current_index)
    let percentage = -1*(ratio * 100);
    this.progress = Math.ceil((100 - percentage));
  }


  // display the current bundle on the form
  displayCurrentLayer(index:number):boolean{
  
    // checks whether the current index count didnt exceed the dataset length
    if(index>this.bundleCountToBeAssign-1){
      this.cdr.detectChanges();
      this.bundleNumber = 0
      this.cutNumber = ""
      this.layNumber = ""
      return true
    }
  

    // currently displaying layer
    this.currentLayer = this.data[index]
    this.cutNumber = this.currentLayer.CutNumber;
    this.layNumber = this.currentLayer.LayNumber;
    this.bundleNumber = this.currentLayer.nBgbundle_nbr;
    return false
    

  }

  openCheckRFIDDialogBox():void{

    let dialogRef;

    this.checkRfidPopupOpened = true;

  if (this.breakpointObserver.isMatched('(max-width: 600px)')) { // Adjust width based on screen size
    

    dialogRef = this.dialog.open(ViewRFIDInfoComponent, { width: '90%'}); // For smaller screens

  } else {


    dialogRef = this.dialog.open(ViewRFIDInfoComponent, { width: '70%' }); // For larger screens

  }

  dialogRef.afterClosed().subscribe(result => {
    this.focusRFIDInput(Object());

    this.checkRfidPopupOpened = false;
  
  });

  }


  // assign the rfid
  submitRFID(){

    if(this.rfidNumber===''){
      this.notification.openErrorSnackBar('Please scan an unassigned rfid card to proceed')
      return;
    }

    if(this.display_current_index>this.bundleCountToBeAssign-1){
      this.notification.openSnackBar('All bundles are completed')
      this.rfidNumber = ""
      return
    }
   
    this.validateRFIDAPI(this.rfidNumber).then(result=>{
      
      // increase the current tag count
      this.currentTag++;

        // updating the table
        if(this.tagSerial>0){

          if(this.currentTag==1){
            
            this.updateTable({cCutNo:this.cutNumber,cLayNo:this.layNumber,crfid:this.rfidNumber,copy:'N',nBgBnno:this.bundleNumber})
          }
          else{

            this.updateTable({cCutNo:this.cutNumber,cLayNo:this.layNumber,crfid:this.rfidNumber,copy:'Y',nBgBnno:this.bundleNumber})

          }
          
        }
        else{

          this.updateTable({cCutNo:this.cutNumber,cLayNo:this.layNumber,crfid:this.rfidNumber,copy:'N',nBgBnno:this.bundleNumber})
        
        }


        // check whether the tag serial and current tag is same
        if(this.isCurrentTagCountAndFormTagCountSame()){

          this.assignRFID(this.currentLayer.nBgbundle_nbr,this.rfidNumber,this.currentLayer.BundleQuantity,this.currentTag,this.currentLayer.nStyleCD)

        
          this.printEach();
          // reset all data for the new bundle if 
          this.display_current_index++;
          this.calculateProgress()
          
          this.displayCurrentLayer(this.display_current_index)
          

          this.currentTag = 0;
          this.tagSerial = 1;
          this.pushed_current_index++;
          this.rfidNumber = "";
          this.assignedList = []
          this.assignedRFIDsForCurrentbndl=[];
          this.testPrint2 = [];

          return
     
         }
   

      // assign the rfid number
      this.assignRFID(this.currentLayer.nBgbundle_nbr,this.rfidNumber,this.currentLayer.BundleQuantity,this.currentTag,this.currentLayer.nStyleCD)



    }).catch(error=>{

      this.rfidNumber = "";
      this.notification.openErrorSnackBar(error.message+' please use a new one')

    })

  }

  isCurrentTagCountAndFormTagCountSame(){
    
    if(this.tagSerial===this.currentTag){
      return true;
    }
    return false

  }

  // spinner
  increment() {
    this.tagSerial++;
    this.rfidInput.nativeElement.focus()
  }

  decrement() {
    if (this.tagSerial > 1) {
      this.tagSerial--;
    }
    this.rfidInput.nativeElement.focus()
  } 


  // onchange events
  onChangeRFID(event: Event){
    this.rfidNumber = (event.target as HTMLInputElement).value
  }


  // table details
  scannedRFIDS:ScannedRFIDs[]=[];
  dataSource: any;
  displayedColumns: string[] = ['Lay Number','Cut Number','Bundle Number','RFID Number','Copy (Y/N)'];
  selectedBundels:any[] = []


  updateTable(row:ScannedRFIDs){

    this.assignRFIDForCurrentBundle(this.data[this.pushed_current_index].nBgbundle_nbr,
      row.crfid,this.data[this.pushed_current_index].BundleQuantity,this.currentTag,this.data[this.pushed_current_index].nStyleCD,
      this.data[this.pushed_current_index].cBColor,this.data[this.pushed_current_index].CutFactory,this.data[this.pushed_current_index].CutYear,
      this.data[this.pushed_current_index].LayNumber,this.data[this.pushed_current_index].CutNumber
      )
    this.scannedRFIDS.push(row)
    this.dataSource = new MatTableDataSource(this.scannedRFIDS);

  }


  // filters
  filterLayNumber(event: Event) {

    const filterValue = (event.target as HTMLInputElement).value

    this.dataSource.filterPredicate = (data: ScannedRFIDs, filter: string) => {
      return data.cLayNo.toString().startsWith(filter);
     };
    
     this.dataSource.filter = filterValue;
  }

  filterBundleNumber(event: Event) {

    const filterValue = (event.target as HTMLInputElement).value

    this.dataSource.filterPredicate = (data: ScannedRFIDs, filter: string) => {
      return data.nBgBnno.toString().startsWith(filter);
     };
    
     this.dataSource.filter = filterValue;
  }

  filterCutNumber(event: Event) {

    const filterValue = (event.target as HTMLInputElement).value

    this.dataSource.filterPredicate = (data: ScannedRFIDs, filter: string) => {
      return data.cCutNo.toString().startsWith(filter);
     };
    
     this.dataSource.filter = filterValue;
  }

  filterRFID(event: Event) {

    const filterValue = (event.target as HTMLInputElement).value

    this.dataSource.filterPredicate = (data: ScannedRFIDs, filter: string) => {
      return data.crfid.toString().startsWith(filter);
     };
    
     this.dataSource.filter = filterValue;

  }


    
/*--------------------------------------------Printing------------------------------------------------*/

print(){

      const body = this.generatePrintAPIcallBody();      
      let labelsData:any = [];
  
      this.printApi.getPrintLabels(body).subscribe(result => {
        
        if(result.length > 0){
          labelsData = result;
          this.processPrintLabelData(result);
          
        }

        this.isDialogBoxClosed = false;

      })
  
  
}
  
  
    processPrintLabelData(data:any){
      
      let zpl = '';
      for(let x = 0; x < data.length; ++x){
        zpl += this.generateZpl(data[x]);
      }
  
      this.printNew(zpl);
  
    }
  
    generateZpl(record:any){
      return `^XA^JZY^KL1^SZ2^PR4^MMT^XZ
^XA^PON^CF0,22^LH190,60  ; Shifted LH (Label Home) to the left by 50 units
 
^FO50,0^FDTAG ^FS
^FO100,0^FD : ${record.nBTagNo} ^FS
^FO270,0^FDLAY ^FS
^FO320,0^FD : ${record.cLayNo} ^FS
 
^FO50,30^FDCUT ^FS
^FO100,30^FD : ${record.cCutNo} ^FS
^FO270,30^FDLOT ^FS
^FO320,30^FD : ${record.CutLot} ^FS
 
^FO50,60^FDBUN ^FS
^FO100,60^FD : ${record.nBgbundle_nbr} ^FS
^FO270,60^FDQTY^FS
^FO320,60^FD : ${record.nBQty} ^FS

^FO270,90^FDSIZE^FS  ; Moved SIZE under QTY
^FO320,90^FD : ${record.cBSize}^FS ; Aligned the size value under QTY value
 
^FO50,90^FDSTL^FS
^FO100,90^FD : ${record.cStyleNumber} ^FS
 
^FO50,120^FDSHADE^FS
^FO100,120^FD : ${record.cBgshade} ^FS
 
^FO50,150^FDSTK ^FS
^FO100,150^FD : ${record.cBSticker}^FS
 
^FO50,180^FDCOL^FS
^FO100,180^FD : ${record.cBColor} ^FS
 
^FO50,210^FDRFID^FS
^FO100,210^FD : ${record.cBTRFID}^FS
 
^FO50,240^FDBPO^FS
^FO100,240^FD : ${record.cBuyer_Po}^FS

^FO50,270^FDTRKNo^FS
^FO120,270^FD : ${record.cTrackingNumber} ^FS

^FO50,300^FDPROD_CLASS^FS
^FO170,300^FD : ${record.cProductClassification} ^FS

^PQ1^XZ

 
 
\n`;
    }

    public Dataa:any[]=[];
    public theArrayy:any=[];
  
    generatePrintAPIcallBody(){ 
      
  
      if(this.printEachChecked){
        this.theArrayy = this.testPrint2;
      }else{
        this.theArrayy = this.testPrint;
        if (this.testPrint.length === 0){
          window.alert("No cards assigned to print!")
          
        }
        
      }
      
      return  this.loopings(this.theArrayy);
    
      
    }

    loopings(data: any[]){

      let Data:any[] = [];

      for(let x = 0; x < data.length; x++){
   
        let uniquLabel = {
          "CutNumber": data[x].cCutNo,
          "LayNumber": data[x].cLayNo,
          "BundleNumber": data[x].nBgnmber
        }
   
        Data.push(uniquLabel);
   
      }

      const json = {
        "Type": "Print",
        "Year" :this.printAllLablesArr[0].cYear,
        "Fty": this.fty,
        "Data": Data
      }


      return json;

    }
  
  
  
    printNew = (label: any) => {
     
     
      const paragraphToPrint = document.getElementById('paragraph-to-print')?.innerText; 
    
      
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Print</title>
              <style>
                
                body { font-family: Arial, sans-serif; }
                p { font-size: 12pt; }
              </style>
            </head>
            <body>
              <p>${label}</p>
              
            </body>
            <script>
                // Automatically print the page 
                  window.print();
                  window.close();              
    
              </script>
          </html>
        `);
      } else {
        console.error('Failed to open print window');
      }
    };
  


}