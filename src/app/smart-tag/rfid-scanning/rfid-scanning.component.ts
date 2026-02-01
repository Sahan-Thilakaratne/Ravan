import { Component, OnInit, EventEmitter, Output, Input, Inject, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { RfidScanService } from 'src/app/smart-tag-services/rfid-scan.service';
import { SaveProgressComponent } from './save-progress/save-progress.component';
import { DialogRef } from '@angular/cdk/dialog';
import Keyboard from 'simple-keyboard';
import {NgZone } from '@angular/core'

interface ResultItem {
  cSectionName: string;
  
}

interface Food {
  value: string;
  viewValue: string;
}

interface ToggleObject {
  boolSplit: boolean
}

interface DataSourceItem {
  nTrnID: number;
  
}

interface ErrorArrayItem {
  TrnID: number;
  
}

interface DataSourceItem {
  nBgbundle_nbr: string | number;
  
}



@Component({
  selector: 'app-rfid-scanning',
  templateUrl: './rfid-scanning.component.html',
  styleUrls: ['./rfid-scanning.component.css']
})


export class RfidScanningComponent implements OnInit, AfterViewInit {

  
  @ViewChild('rfidInput', { static: false }) rfidInput!: ElementRef;
  @ViewChild('scanQty') scanQty!: ElementRef;

    public terminal: string = 'Cut_Terminal01'
    public username: string = ''
    public terminalID: any = '';
    inputs = {
     scanQTY:''
    };

    // ---- keyboard function -------
    keyboard: Keyboard;
    lastSelectedInputName: string;
    inputName = 'scanQTY';
    showKeyboard: boolean = true;

    onInputFocus = (event: any) => {
      this.inputName = event.target.id;
      console.log(this.inputName)
      console.log(event)
      
     
      this.keyboard.setOptions({
        inputName: event.target.id
      });
    }

    onKeyboardInputChange = (event: any) => {
      this.keyboard.setInput(event.target.value, this.inputName);

      console.log("from onkeyboard input change event.target.value: ",this.inputName)
      console.log("from onkeyboard input change event.target.id: ", )
      
    };

    updateValue(){
      this.balanceQty = this.inputs.scanQTY
    }

    onKeyboard(){
      this.showKeyboard = !this.showKeyboard
    }

    onChange = (input: string) => {

      var inputField = 'this.inputs.' + this.inputName;
     
      let caretPosition = this.keyboard.caretPosition;
      console.log(input,"key is pressing")
      this.balanceQty = input;
      if (caretPosition !== null)
        
        this.setInputCaretPosition(
        document.querySelector(`#${this.inputName}`),
        caretPosition
      );

    };

    setInputCaretPosition = (elem: any, pos: number) => {
      if (elem.setSelectionRange){
        elem.focus();
        elem.setSelectionRange(pos, pos);
      }
    }
  
  
    keyPress(event:any){
      
      if('{bksp}'===event){

       this.balanceQty = "";
        
      }
      else{
        this.balanceQty += event
      }

      this.onInputChangeCalculateBal(event)

    }

    showHideKeyboard(){
      if(this.keyboard == null){
          this.keyboard = new Keyboard({
              debug: false,
              inputName: this.inputName,
              onKeyPress:(button) => this.keyPress(button),
   
              preventMouseDownDefault: false // If you want to keep focus on input make this true
              ,layout: {
                'default': [
                  '1 2 3',
                  '4 5 6',
                  '7 8 9',
                  '0 {bksp}'
                ]
              },
              display: {
                '{bksp}': '⌫'
              }
            });
            this.keyboard.replaceInput(this.inputs);
        }
        if(this.showKeyboard){
            this.showKeyboard = false;
        }
        else{
            this.showKeyboard = true;
        }
        this.cdRef.detectChanges();
  }

  //@Input() label: string = 'Toggle';
  @Input() active: boolean = false;
  @Output() toggleChange = new EventEmitter<boolean>();

  onToggle(): void {
    this.active = !this.active;
    this.showHideKeyboard();

    if(!this.active){
      this.balanceQty = '';
      this.keyboard.replaceInput(this.inputs);
      this.showKeyboard = false;  
      this.showHideKeyboard();

    }
    
    this.toggleChange.emit(this.active);

  }

  
  //Datepicker
  public date : any
  public minDate :any
  public maxDate :any
  

  constructor(private api: RfidScanService, public dialog:MatDialog, private cdRef: ChangeDetectorRef, private ngZone: NgZone) { }

  operationDescriptionDrodownList2: any[] = [];


  ngOnInit(): void {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        const user = JSON.parse(currentUser);
        this.terminalID = user.asset;
        this.username = user.username;
        console.log("Current user:", this.username);
    } 
    else {
        console.error('No currentUser found in localStorage');
        window.alert("No currentUser found in localStorage");
    }
    this.getLineNo()
    this.getValidationDate()
    this.getOperationDescription()
    this.date = new Date();
    this.toISOStringWithoutTime(this.date);
    
  }

  ngAfterViewInit() {
    this.focusRFIDInput();
  }

  focusRFIDInput(): void {
    this.ngZone.runOutsideAngular(() => {
      setTimeout(() => {
        this.rfidInput.nativeElement.focus();
        console.log("Heyy!");
      }, 0);
    });
  }

  thisFunction(){
    console.log("Date:")
    console.log("Date:", this.date)
  }

  isDropdownListsDisabled: boolean = false;
  
  setDropdownsAvailability(){
    if(this.dataSource.length === 0){
      this.isDropdownListsDisabled = false;
    }else{
      this.isDropdownListsDisabled = true;
    }
  }


  //lay dropdown configuration
  public config = {};
  

  public isDropdownDisabled: boolean = true;


  //Table
  public displayColumn: string[] = ['Delete', 'BundleNo', 'Operation',  'Section', 'BundleQuantity', 'ScanQty', 'Balance', 'Style',   'Colour', 'CutNo' ];

  public dataSource : any =[];
  public tempData: any=[];


  //Spinner
  public year: number = 1;
  change(value: number): void {
    this.year = value;
    console.log('Selected year: ', this.year);

    const cutParamss = {
      fty: 'st',
      year: this.year
    }

  }
 

  // store lineno drop down list data 
  selectDefaultLine: string | null = null;
  public lineNoDropdownList : any[] = [];
  public lineNoDropdownList2: any[] = [];
   
    getLineNo(){
      
      this.api.getLine(this.terminalID, this.username).subscribe(result => {
                      
      for (const line of result){
        this.setLineNo(line)          
        //console.log("this is the result:", line);
      }    
        
        
      if(this.lineNoDropdownList2.length === 1){
        this.selectDefaultLine = this.lineNoDropdownList2[0].value;
        this.linesDropdownSelectValue = this.lineNoDropdownList2[0].value;
      }
        
      },
      error => {
        console.error("Error fetching line nos", error)
        window.alert("Error fetching line numbers!");
        window.alert("Terminal ID: " + this.terminalID + " Username: " + this.username + "when trying to fetching Lines");
      }
    )

    }

    setLineNo(data: any){
      
      let element = {
        description: data.cSectionName,
        id: data.nLineID
      }

      let element2 = {
        value: data.nLineID,
        viewValue: data.cSectionName
      }
      this.lineNoDropdownList.push(element)
      this.lineNoDropdownList2.push(element2)
      console.log(element)  
      this.lineNoDropdownList = [...this.lineNoDropdownList]
      this.lineNoDropdownList2 = [...this.lineNoDropdownList2]
    }

    public operation = 'IssuToSew'
    public validDates: any;
    getValidationDate(){
      this.api.getValidationDate(this.operation).subscribe(result => {
        this.validDates = result
        //console.log("Valid dates", this.validDates[0])
        const min = new Date(this.validDates[0].MinDate)
        const max = new Date(this.validDates[0].MaxDate);

        const formattedMinDate = `${min.getFullYear()}-${(min.getMonth() + 1).toString().padStart(2, '0')}-${min.getDate().toString().padStart(2, '0')}`;
        const formattedMaxDate = `${max.getFullYear()}-${(max.getMonth() + 1).toString().padStart(2, '0')}-${max.getDate().toString().padStart(2, '0')}`;

        this.minDate = formattedMinDate;
        this.maxDate = formattedMaxDate;
        this.date = formattedMaxDate;
      },
      error => {
        console.error('Error fetching Validation dates:', error);
        
        
      }
    )
    }

    toISOStringWithoutTime(date: Date){
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, '0'); // months are 0-based
      const day = date.getDate().toString().padStart(2, '0');
      this.date =  `${year}-${month}-${day}`;
    }

    //Get operation description
    selectDefaultOperaion: string | null = null;
    public oDescription: any;
    public operationDescriptionDrodownList :any[] = [];
    getOperationDescription(){
      this.api.getOperationsDescription(this.terminalID, this.username).subscribe(result => {
        this.oDescription = result;

        console.log("Operation Descriptions:", this.oDescription)

        for(const des of result){
          this.setODescriptions(des)
        }

        if(this.operationDescriptionDrodownList2.length === 1){
          this.selectDefaultOperaion = this.operationDescriptionDrodownList2[0].value
          this.operationsDropdownSelectValue = this.operationDescriptionDrodownList2[0].value
          this.operationsDropdownSelectViewValue = this.operationDescriptionDrodownList2[0].viewValue
          
        }
      },
      error => {
        console.error('Error fetching Operations:', error);
        
        window.alert("Error fetching Operations!");
        window.alert("Terminal ID: " + this.terminalID + " Username: " + this.username + " when trying to fetching Operations");

      }
    )
      
    }

    setODescriptions(data: any){
      
      let element = {
        id: data.nJobID,
        description: data.cJobDescription
      }
      let element2 = {
        value: data.nJobID,
        viewValue: data.cJobDescription,
        boolSplit: data.bPartialScan
      }
      this.operationDescriptionDrodownList.push(element)
      this.operationDescriptionDrodownList2.push(element2)
      //console.log(this.foods)  
      this.operationDescriptionDrodownList = [...this.operationDescriptionDrodownList]
      this.operationDescriptionDrodownList2 = [...this.operationDescriptionDrodownList2]
      
    }

    public operationsDropdownSelectValue: any;
    public operationsDropdownSelectViewValue: any;

    onOperationChange(event:any):void{

      console.log('Selected value:', event);
      this.operationsDropdownSelectValue = event.value;
      for(let x = 0; x < this.operationDescriptionDrodownList2.length; x++){
        if(this.operationDescriptionDrodownList2[x].value == event.value){
          this.operationsDropdownSelectViewValue = this.operationDescriptionDrodownList2[x].viewValue;
          this.setToggleButtonActivity(this.operationDescriptionDrodownList2[x]);
        }
      }
      console.log('Selected operation:', this.operationsDropdownSelectViewValue);

      /*for(let x = 0; x < this.dataSource.length; x++){
        this.dataSource[x].Operation = this.operationsDropdownSelectViewValue;
        this.dataSource[x].JobID = this.operationsDropdownSelectValue;
        
      }*/

        this.cdRef.detectChanges(); // Ensure change detection happens before focusing

        this.focusRFIDInput();
      
    }

    @Input() toggleButtonActiveness: boolean = true; //Set toggle button active
    

    setToggleButtonActivity(object: ToggleObject){
     console.log("This is the object: ", object)
     if(object.boolSplit == false){
       this.active = false;
       this.toggleButtonActiveness = false;
     }
     else{
       this.toggleButtonActiveness = true;
     }
    }

    public linesDropdownSelectValue: any;
    public linesDropdownSelectViewValue: any;
    onLineChange(event:any):void{
      
      console.log('Selected value:', event.value);
      this.linesDropdownSelectValue = event.value;
      for(let x = 0; x < this.lineNoDropdownList2.length; x++){
        console.log(this.lineNoDropdownList2[x].viewValue)
        console.log(this.lineNoDropdownList2[x].value)
        if (this.lineNoDropdownList2[x].value == event.value){
          this.linesDropdownSelectViewValue = this.lineNoDropdownList2[x].viewValue
        }
      }
      console.log('Selected line:', this.linesDropdownSelectViewValue);

      /*for(let x = 0; x < this.dataSource.length; x++){
        
        this.dataSource[x].LineID = this.linesDropdownSelectValue;
        
      }*/

        this.cdRef.detectChanges(); // Ensure change detection happens before focusing

        this.focusRFIDInput();
      
    }
    


    //GetRfidDetail
    inputValue: string ='';
    private inputTimeout: any;

    
    onInputChange(): void{
      /// Store the input value before clearing
    const inputValue = this.inputValue.trim(); // Ensure that there are no leading/trailing spaces

    // Check if the dropdowns are selected
    if (this.linesDropdownSelectValue === null || this.operationsDropdownSelectValue === null) {
        window.alert("Line and Operation must be selected!");
        this.inputValue = ''; // Clear the input field
        return;
    }

    // Check if the RFID input is already scanned
    let bool: boolean = false;
    for (let i = 0; i < this.rfidInputs.length; i++) {
        if (inputValue === this.rfidInputs[i]) {
            bool = true;
            break; // Exit the loop once a match is found
        }
    }

    // If the card is already scanned, show an alert and clear the input field
    if (bool === true) {
        window.alert("Card already scanned!");
        this.inputValue = ''; // Clear the input field
    } else {
        // Process the RFID details
        this.getRfidDetail();
        
    }
    
    }




    getRfidDetail(){
      //console.log("gggg",this.dataModelDes.id)
      //console.log("hhhhh", this.selectedOperationn.id)
      //console.log("Operation ID: ", this.operationsDropdownSelectValue)
      //console.log("Line ID: ", this.linesDropdownSelectValue)
      let bundle = {}
      const testRfid = "testabc222"
      const jobId = 949
      const fty = 'SFL'
      const line = 1
      
      this.api.getRfidData(this.inputValue, this.operationsDropdownSelectValue, fty, this.linesDropdownSelectValue).subscribe(result => {

      console.log("BUndleee:", result[0])

      if(result[0] != null){

        if(result[0].BalanceQty == 0){
          window.alert("Cannot scan. Balance quantity is 0")
          this.inputValue = ''
      } else if(result[0].BalanceQty < 0){
        window.alert("Cannot scan. Balance quantity has a minus value")
          this.inputValue = ''
      }
        
        
      else{
        this.setBundle(result[0])
      }
          
      }
         
      else{
        if(this.inputValue != ''){
          window.alert("Invalid Card!");
          this.inputValue = ''
        }          
      }
        
      },
      error => {
        console.error('Error fetching RFID data:', error);
        
        if (error.response && error.response.status === 406){
          window.alert(error.response.data.message);
          this.inputValue = ''
        }else{
          window.alert("An error occured while fetching the RFID data.")
          this.inputValue = '';
        }

      }
    )
    }

    bundleQty: string =''
    balance: any;
     
    rfidInputs: string[] = []

    setBundle(data: any){
           
      if(this.active == true){
        console.log("Togle button active detected")
        let tempObj1 = {
          "nTrnID": data.nTrnID,
          "rfidNumber": this.inputValue,
          "nRFID_GenID": data.nRFID_GenID,
          "nBgbundle_nbr": data.nBgbundle_nbr,
          "OperationID": data.OperationID,
          "Operation": this.operationsDropdownSelectViewValue,
          "nStyleCode": data.nStyleCode,
          "cStyleNumber": data.cStyleNumber,
          "CutBundleNumber": data.CutBundleNumber,
          "BalanceQty":data.BalanceQty,
          "BundleQuantity": data.BundleQuantity,
          "bal": "",
          "Colour": data.Colour,
          "cCutNo": data.cCutNo,
          "JobID": this.operationsDropdownSelectValue,
          "LineID": this.linesDropdownSelectValue,
          "Section": data.Section,
          "Split": "1"
  
        }
        console.log("Temp obj1: ", tempObj1)
        this.tempData.push(tempObj1)
        this.handleBalaceQty()
        
      }
      else{
        
        let tempObj2 = {
          "nTrnID": data.nTrnID,
          "rfidNumber": this.inputValue,
          "nRFID_GenID": data.nRFID_GenID,
          "nBgbundle_nbr": data.nBgbundle_nbr,
          "OperationID": data.OperationID,
          "Operation": this.operationsDropdownSelectViewValue,
          "nStyleCode": data.nStyleCode,
          "cStyleNumber": data.cStyleNumber,
          "CutBundleNumber": data.CutBundleNumber,
          "BalanceQty":data.BalanceQty,
          "BundleQuantity": data.BundleQuantity,
          "bal": 0,
          "Colour": data.Colour,
          "cCutNo": data.cCutNo,
          "JobID": this.operationsDropdownSelectValue,
          "LineID": this.linesDropdownSelectValue,
          "Section": data.Section,
          "Split": "0"
  
        }

        console.log("Temp obj2: ", tempObj2)

        this.dataSource.unshift(tempObj2)
        this.dataSource = [...this.dataSource]
        this.setDropdownsAvailability();
      
        this.rfidInputs.unshift(this.inputValue)
        this.inputValue=''
        const length = this.dataSource.length
      
        //this.bundleQty = this.dataSource[0].BundleQuantity
        //this.balance = this.dataSource[length-1].BundleQuantity - this.balanceQty
        //this.balance = 0;
      
        this.setNoOfScannedCards()

      }
      
    }


    selectionChangedLine(selectedItems: any) {        
    }

  
    selectionChangedDes(selectedItems: any) {       
    }

    public dataModelLine: any;
    public dataModelDes: any ;
    

    //BalanceQty
    balanceQty: any;
    public tempBalanceQty: any;
    
    handleBalaceQty(){
      console.log("Handle balance qty function called")
      const length = this.tempData.length
      
      if(length == 1){
        console.log("Length == 1 if condition hit")
        //this.balanceQty = this.dataSource[length-1].BalanceQty
        this.bundleQty = this.tempData[0].BundleQuantity
        this.balanceQty = this.tempData[0].BalanceQty
        this.tempBalanceQty = this.tempData[0].BalanceQty
        
        this.balance = 0;
        
      }else{
        console.log("Length != 1 else condition hit")
        this.tempData.splice(0,1)
        this.bundleQty = this.tempData[0].BundleQuantity
        this.balanceQty = this.tempData[0].BalanceQty
        this.balance = 0;
        this.tempBalanceQty = this.tempData[0].BalanceQty
        
      }
      
      //console.log("balanceQty", this.balanceQty)
    }
    






    handleSaveButton(){
            
      const lengthTemp = this.tempData.length
      
      if(parseInt(this.tempData[lengthTemp-1].BundleQuantity) < parseInt(this.balanceQty) || parseInt(this.tempBalanceQty) < parseInt(this.balanceQty) || this.balanceQty == ''){
        window.alert("Total Scan Quantity Can't Exceed The Bundle Qty");
        //this.tempData.pop()
        //this.tempData.splice(0, this.tempData.length);
        
        
      }else{
        this.dataSource.unshift(this.tempData[lengthTemp-1])
      this.dataSource = [...this.dataSource]
      this.setDropdownsAvailability()
      const length = this.dataSource.length
      //Maintain the flow of this following two code lines
      this.dataSource[0].bal = this.dataSource[0].BalanceQty-this.balanceQty
      this.dataSource[0].BalanceQty = this.balanceQty
      ////////////////////////////////////////////////////////////////////////////////////
      //console.log("THe original balanceQTY: ", this.dataSource[length-1].BalanceQty)
      //console.log("THe typed scan qty: ", this.balanceQty)
      //console.log("THe balance: ", this.dataSource[length-1].bal)
      this.rfidInputs.unshift(this.inputValue)
      this.inputValue=''
      this.balanceQty =''
      this.balance = ''

      this.active = false;
      this.tempData.pop()
      this.tempData.splice(0, this.tempData.length);
      this.toggleChange.emit(this.active);
      this.showHideKeyboard();
      this.setNoOfScannedCards()

      }
    
      
    }

    //No of cards scanned
    public noOfScannedCards = 0;
    public sumOfScannedQty = 0;
    setNoOfScannedCards(){
      this.noOfScannedCards = this.dataSource.length;

      //set sum of scan qty
      this.sumOfScannedQty = 0;
      for (let i = 0; i < this.dataSource.length; i++){
        this.sumOfScannedQty += parseInt(this.dataSource[i].BalanceQty);
        console.log("Sum of scanned: ", this.sumOfScannedQty)
      }     

    }
    
    //Duplicate bundle numbers identifier
    isDuplicate(bundleNo: string | number): boolean {
      return this.dataSource.filter((item: DataSourceItem) => item.nBgbundle_nbr === bundleNo).length > 1;
    }
    
    
    

    public cardsBuffer : any =[];
    public progressValue: number = 0;
    public totalSteps: any;

    saveScannedCardsBuffer(){
        
      this.totalSteps = this.dataSource.length;
      this.progressValue = 0;

      for(let x = 0; x < this.dataSource.length; x++){
          

        try{
          console.log(x,"index")

            //console.log(this.dataSource[x])
            
          let thisElement = {
            "nTrnID": this.dataSource[x].nTrnID,
            "RFIDNo":this.dataSource[x].nRFID_GenID,
            "JobID":this.dataSource[x].JobID,
            "OperationID":this.dataSource[x].OperationID,
            "StyleCode":this.dataSource[x].nStyleCode,
            "ScanQty":this.dataSource[x].BalanceQty,
            "ScanBy":this.username,
            "EPF":"340",
            "Fty":"SFL",
            "LineID":this.dataSource[x].LineID,
            "TerminalID":this.terminalID,
            "Split":this.dataSource[x].Split
          }

          

          this.cardsBuffer.push(thisElement)

          }catch(error){
            console.log(error)
          }      
          
          // Update the progress
      this.progressValue = ((x + 1) / this.totalSteps) * 100;

     }     
        
     this.api.saveRfidBuffer(this.cardsBuffer).subscribe(result => {
          console.log(result);

        if (result['Records Effected'][0] === this.totalSteps) {
          this.progressValue = 100; // Complete the progress bar
        }

        },
      error => {
        console.error("An error occured while saving the card buffer", error);
      } )

      this.openPopup();
      }

      

      onInputChangeCalculateBal(event: any): void{
        
        //this.balance = parseInt(this.bundleQty, 10) - this.balanceQty;
        let tempBalance = this.tempData[0].BalanceQty - this.balanceQty;
        
        //if(parseInt(this.tempData[0].BalanceQty) < parseInt(this.balanceQty)){
          //window.alert("Scan Qty cannot exceed Balance Qty!")
                      
          //this.balanceQty = this.tempData[0].BalanceQty;          
          //this.balance = 0; 

        //}else{
          this.balance = tempBalance;
        //}
      }

      openPopup(){

        if(this.dataSource.length > 0){
          if(this.hasDuplicateBundleNmbr(this.dataSource)){
            console.log("Duplicate bundle numbers detected! Please remove the duplicates before submitting.");
            //window.alert("Duplicate bundle numbers detected! Please remove the duplicates before submitting.");
            this.removeDuplicateBundleNumbers(this.dataSource);
            
          }
          const dialogRef = this.dialog.open(SaveProgressComponent, {
            width: '50%',
            height: '50vh',
            data:  this.dataSource
          })

          dialogRef.afterClosed().subscribe(result => {
            if(result.length > 0){
              console.log("Error details come from main component: ", result);
              console.log("Data source: ", this.dataSource)
              this.handleSavingErrors(result);
            }else{
              this.clearTable();
            }
          })
        }
        else{
          window.alert("Scan cards before submitting!")
        }  
             
      }

      // Function to check for duplicate bundle numbers
      hasDuplicateBundleNmbr(dataSource:any) {
        const cBndleNumberCount : any=[];
      
        
        for (let item of dataSource) {
            const nBgbundle_nbr = item.nBgbundle_nbr;
        
            
            if (cBndleNumberCount[nBgbundle_nbr]) {
              cBndleNumberCount[nBgbundle_nbr]++;
            } else {
              cBndleNumberCount[nBgbundle_nbr] = 1;
            }
          
            
            if (cBndleNumberCount[nBgbundle_nbr] > 1) {
                return true;
            }
        }
      
        // If no duplicates are found, return false
        return false;
      }

      removeDuplicateBundleNumbers(dataSource: any) {
        const uniqueBundleNumbers = new Set();  
        const result = [];  
    
        for (let item of dataSource) {
            const nBgbundle_nbr = item.nBgbundle_nbr;
    
            
            if (!uniqueBundleNumbers.has(nBgbundle_nbr)) {
              uniqueBundleNumbers.add(nBgbundle_nbr);
                result.push(item);
            }
            
        }
    
        
        this.dataSource = result;
    }


      clearTable(){
        this.dataSource.splice(0, this.dataSource.length);
        this.dataSource = [...this.dataSource]
        this.setDropdownsAvailability()
        this.rfidInputs.splice(0, this.rfidInputs.length)
        this.setNoOfScannedCards();
        this.bundleQty = '';
        this.balance = '';
        this.inputValue='';

        this.cdRef.detectChanges(); // Ensure change detection happens before focusing

        this.focusRFIDInput();
      }

      handleSavingErrors(errorArray: any){
                
        const filteredArray1 = this.dataSource.filter((item1: DataSourceItem) => 
          errorArray.some((item2: ErrorArrayItem) => item1.nTrnID === item2.TrnID)
        );

      
        this.dataSource = filteredArray1;
        this.dataSource = [...this.dataSource]
        console.log("New data source: ", this.dataSource)
        this.setNoOfScannedCards();

      }
      

      removeRecord(bundleNmbr:any, rfidNumber:any){
        
        for(let x = 0; x < this.dataSource.length; x++){
          if(this.dataSource[x].nBgbundle_nbr == bundleNmbr){  
            this.dataSource.splice(x, 1);
            this.dataSource = [...this.dataSource]
          break;
          }
          
        }

        for(let x = 0; x < this.rfidInputs.length; x++){          
          if(this.rfidInputs[x] == rfidNumber){
            
            this.rfidInputs.splice(x, 1);
            this.rfidInputs = [...this.rfidInputs]
            this.setNoOfScannedCards()
          break;
          }
          
        }
      }





      
    

}
