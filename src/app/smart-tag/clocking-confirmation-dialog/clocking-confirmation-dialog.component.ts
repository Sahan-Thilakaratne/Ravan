import { Component ,Inject} from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-clocking-confirmation-dialog',
  templateUrl: './clocking-confirmation-dialog.component.html',
  styleUrls: ['./clocking-confirmation-dialog.component.css']
})
export class ClockingConfirmationDialogComponent  {

  constructor(public dialogRef: MatDialogRef<ClockingConfirmationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any) { }

  
  onNoClick(): void {
    this.dialogRef.close();
  }
}
