import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
    providedIn: 'root'
})
export class NotificationService {

    constructor(private snackBar: MatSnackBar) { }

    public openSnackBar(message: string) {
        this.snackBar.open(message, '', {
            duration: 3000
        });
    }

    public openErrorSnackBar(message: string) {
        this.snackBar.open(message, '', {
            duration: 3000,
            panelClass:['custom-snackbar-error']
        });
    }

    public openSuccessSnackBar(message: string) {
        this.snackBar.open(message, '', {
            duration: 3000,
            panelClass:['custom-snackbar-success']
        });
    }

    public openWarningSnackBar(message: string,duration:number=3000) {
        this.snackBar.open(message, '', {
            duration: duration,
            panelClass:['custom-snackbar-warning']
        });
    }

    

}
