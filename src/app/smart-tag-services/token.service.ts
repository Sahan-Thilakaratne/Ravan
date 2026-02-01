import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import axios from 'axios';
import { environment } from 'src/environments/environment.prod';


@Injectable({
  providedIn: 'root'
})
export class TokenService {
  private loginUrl: string = environment.apiUrl+"/api/v1/login";

  constructor() { }

  login(username: string, password: string): Observable<any> {
    const body = {
      username: username,
      password: password
    };

    return new Observable(observer => {
      axios.post(this.loginUrl, body)
        .then(res => {
          observer.next(res.data.token);
          observer.complete();
        })
        .catch(err => {
          observer.error(err);
        });
    });
  }
}
