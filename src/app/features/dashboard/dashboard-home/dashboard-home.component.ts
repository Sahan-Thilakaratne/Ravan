import { Component, OnInit } from '@angular/core';
import { NotificationService } from 'src/app/core/services/notification.service';
import { Title } from '@angular/platform-browser';
import { NGXLogger } from 'ngx-logger';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';



import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);
 
@Component({
  selector: 'app-dashboard-home',
  templateUrl: './dashboard-home.component.html',
  styleUrls: ['./dashboard-home.component.css']
})
export class DashboardHomeComponent implements OnInit {
  currentUser: any;
  
  public oracleSummaryDataSource: MatTableDataSource<{ cRequestMethod: string; cApiEndPoint: string; Count: number }> = new MatTableDataSource<{ cRequestMethod: string; cApiEndPoint: string; Count: number }>([]);
  displayedColumnsOracle: string[] = ['cRequestMethod', 'cApiEndPoint', 'Count'];
 
  public starSummaryDataSource: MatTableDataSource<{ cService: string; Count: number }> = new MatTableDataSource<{ cService: string; Count: number }>([]);
  displayedColumnsStar: string[] = ['cService', 'Count'];

  ngOnInit() {
    this.getOracleExceptionsSummary();
    this.getStarExceptionsSummary();
    // console.log("Value:"+this.getDeviceSerialCookie());
  }

  getDeviceSerialCookie(): string | null {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
        const [name, value] = cookies[i].trim().split('=');
        if (name === 'DEVICE_SERIAL') {
            return value;
        }
    }
    return null; // Return null if the cookie is not found
}

  getOracleExceptionsSummary() {
    // Removed code related to fetching Oracle exceptions summary
  }

  getStarExceptionsSummary() {
    // Removed code related to fetching Star exceptions summary
  }

  onApiEndPointClick(apiEndPoint: string, Method: string){
    // Removed code related to handling API endpoint clicks
  }
}
