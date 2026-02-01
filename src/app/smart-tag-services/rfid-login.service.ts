import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import axios from 'axios';
import { NotificationService } from '../core/services/notification.service';
import { environment } from 'src/environments/environment.prod';


@Injectable({
  providedIn: 'root'
})
export class RfidLoginService {
  private baseUrl: string = environment.apiUrl+"/api/v2/Clocking/GetLoginEmployee?rfid=1234567890";
  tokenn: any;
  
  constructor(private notification:NotificationService) { }

  getLoginEmployee(rfid: string): Observable<any> {
    const url = `${this.baseUrl}/GetLoginEmployee?rfid=${rfid}`;
    console.log('Request URL:', url); 
    console.log('Using Tokens:', this.tokenn); 

    return new Observable(observer => {
      axios.get(url, {
        headers: {
          'Authorization': `bearer ${this.tokenn}`
        }
      })
      .then(response => {
        console.log('API response:', response.data); 
        if (response.data && response.data.length > 0 && response.data[0].cLginRFID) {
          observer.next(response.data[0].cLginRFID);
          observer.complete();
        } else {
          observer.error('Unexpected response format');
        }
        
      })
      .catch(error => {
        console.error('Error on Service:', error); 
        observer.error(error);
      });
    });
  }

}