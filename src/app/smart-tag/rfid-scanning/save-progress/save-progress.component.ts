import { Component, Inject, OnInit, Output, Input } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { RfidScanService } from 'src/app/smart-tag-services/rfid-scan.service';
import { EventEmitter } from 'stream';

@Component({
  selector: 'app-save-progress',
  templateUrl: './save-progress.component.html',
  styleUrls: ['./save-progress.component.css']
})
export class SaveProgressComponent implements OnInit {

  public active: boolean = false;
  errorDetails: any[] = [];


  constructor(private ref:MatDialogRef<SaveProgressComponent>, @Inject(MAT_DIALOG_DATA) public data: any, private api: RfidScanService) { }


  closePopup(){
    this.ref.close(this.errorDetails);
  }

  public terminalID: any = '';
  public username: string = ''
  public FactoryCode: string ='';

  ngOnInit(): void {
    this.save(this.data);
    
    
  }



  public cardsBuffer : any =[];
    public progressValue: number = 0;
public totalSteps: any;
public message: string = '';

  getLocalData(){
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        const user = JSON.parse(currentUser);
        this.terminalID = user.asset;
        this.username = user.username;
        this.FactoryCode = user.FactoryCode;
        console.log("Current user:", this.username);
    } 
    else {
        console.error('No currentUser found in localStorage');
        window.alert("No currentUser found in localStorage");
    }

  }


  save(array: any[]):void{

    this.totalSteps = array.length;
  this.progressValue = 0;
  this.getLocalData();

        for(let x = 0; x < array.length; x++){
          

          try{
            console.log(x,"index")


              //console.log(this.dataSource[x])
            

          let thisElement = {
            "TrnID": array[x].nTrnID,
            "RFIDNo":array[x].nRFID_GenID,
            "JobID":array[x].JobID,
            "OperationID":array[x].OperationID,
            "StyleCode":array[x].nStyleCode,
            "ScanQty":array[x].BalanceQty,
            "ScanBy":this.username,
            "EPF":"",
            "Fty":this.FactoryCode,
            "LineID":array[x].LineID,
            "TerminalID":this.terminalID,
            "Split":array[x].Split
          }

          this.cardsBuffer.push(thisElement)

          }catch(error){
            console.log(error)
          }      
          
          // Update the progress
    this.progressValue = ((x + 1) / this.totalSteps) * 100;

        }     
        this.api.saveRfidBuffer(this.cardsBuffer).subscribe(
          result => {
            console.log("Cards buffer", this.cardsBuffer);
            console.log("Resulttt", result);
      
            if (result && result.Status && result.Status.length > 0) {
              const status = result.Status[0];
              console.log("Total: ", status.Total);
              console.log("Success: ", status.Sucess);
              console.log("Errors: ", status.Errors);
      
              if (status.Errors > 0 && status.ErrorDetail && status.ErrorDetail.length > 0) {
                this.errorDetails = status.ErrorDetail;
                console.log("Error Details: ", this.errorDetails);
              }
      
              if (status.Sucess === status.Total) {
                console.log("Success: All RFID scans were saved successfully.");
                this.message = 'All RFID scans were saved successfully.'
              } else if (status.Errors > 0) {
                console.error("Error: Some RFID scans failed to save.");
                this.message = 'Some RFID scans failed to save.'
              }

              this.active = true;
            }
      
            if (result.status === 200) {
              this.progressValue = 100; // Complete the progress bar
              console.log("This is the progress value: ", this.progressValue);
              this.active = true;
            }
            //this.ref.close(this.errorDetails);
          },
          error => {
            console.error("An error occurred while saving the card buffer", error);
          }
        );

  }

  

}
