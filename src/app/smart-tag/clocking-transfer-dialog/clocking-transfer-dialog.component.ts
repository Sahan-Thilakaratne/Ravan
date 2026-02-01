import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-clocking-transfer-dialog',
  templateUrl: './clocking-transfer-dialog.component.html',
  styleUrls: ['./clocking-transfer-dialog.component.css']
})
export class ClockingTransferDialogComponent  {

  constructor(
    public dialogRef: MatDialogRef<ClockingTransferDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }


  onNoClick(): void {
    this.dialogRef.close();
  }
}
