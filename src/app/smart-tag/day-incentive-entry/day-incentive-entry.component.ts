import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription, Observable } from 'rxjs';
import axios from 'axios';
import { environment } from "src/environments/environment.prod"; 
import { DatePipe } from '@angular/common';
import { NotificationService } from 'src/app/core/services/notification.service';// Assuming NotificationService is imported correctly
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { IncentiveService } from '../../smart-tag-services/Incentives.service';
import { TInfoService } from '../../smart-tag-services/postterminalinfo.service'
import Swal from 'sweetalert2';

@Component({
  selector: 'app-day-incentive-entry',
  templateUrl: './day-incentive-entry.component.html',
  styleUrls: ['./day-incentive-entry.component.css']
})
export class DayIncentiveEntryComponent implements OnInit {
  selectedOption: string;
  selectedDate: Date | null = null;
  formattedDate: string | null = null;
  incentiveAmount: number;
  Proposedvalue: number;
  Forecastpcsvalue : number;
  selectedline: number;
  selectedfactory: string;
  updateincentive: number;
  updateForecastpcsvalue : number;
  filteredJobs: any[];
  jobs: any[] = [];
  options = [
    { value: '1', viewValue: '1' },
    { value: '2', viewValue: '2' },
    { value: '3', viewValue: '3' }
  ];
  private subscription: Subscription = new Subscription();
  private token: string; // Assuming token is a string
  private LID: any;
  sections: any[] = [];
  selectedSection: string = '';
  constructor( private notification: NotificationService,
    private authenticationService: AuthenticationService,
    private IncentiveService: IncentiveService,
    private datePipe: DatePipe,
    private TInfoService: TInfoService
  ) { }

  submitIncentive() {
    this.IncentiveService.postIncentive(this.selectedline, this.formattedDate as string, this.incentiveAmount, this.Proposedvalue, this.Forecastpcsvalue).subscribe(
      (response) => {
        console.log('Incentive successfully posted', response);
        // Handle success response here, like updating the UI
        Swal.fire({
          title: 'Success',
          text: 'Data added successfully!',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#0797a0'
        });
        console.log("This lines9999",this.selectedline)
      },
      (error) => {
        console.error('Error posting incentive', error);
        Swal.fire({
          title: 'Error',
          text: 'Failed to add data. Please try again later.',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#f27474'
        });
        // Handle error here, like showing a notification
      }
    );
  }



  ngOnInit(): void {
    this.subscribesection();
   
  }

  OnSubmit(){
    if (!this.selectedDate || !this.selectedSection){
      Swal.fire({
        title: 'Missing Fields',
        text: 'Please input all the required fields.',
        icon: 'warning',
        confirmButtonText: 'OK',
        confirmButtonColor: '#f8c200'
      });
    }else{
    this.submitIncentive();}
    this.onDateChange();
  }

  onDateChange() {
    if (this.selectedDate) {
      // Format the selected date as 'YYYY-MM-DD'
      this.formattedDate = this.datePipe.transform(this.selectedDate, 'yyyy-MM-dd');
      console.log("********************",this.formattedDate); // Log the formatted date to the console
    } else {
      this.formattedDate = null; // Reset if no date is selected
    }
  }

  OnButtonClicked(){ //Load Data
    if(!this.selectedDate || !this.formattedDate || !this.selectedline){
      Swal.fire({
        title: 'Incomplete Details',
        text: 'Please fill all the required details.',
        icon: 'warning',
        confirmButtonText: 'OK',
        confirmButtonColor: '#f8c200'
      });
   
    }
    else{
      this.fetchIncentives();
    }
  
  }

  formatForSmallDateTime(dIncentiveDate: string): string {
    // Assuming dIncentiveDate is in the format "YYYY-MM-DD"
    // Append " 00:00:00" to make it compatible with SMALLDATETIME
    return `${dIncentiveDate} 00:00:00`;
  }



  // Assuming assignToken method exists and returns a token string
  public assignToken(): string {
    let user = this.authenticationService.getCurrentUser();
    return user.token;
    // console.log(this.token)
  }

  fetchIncentives(): void {
    console.log('Fetching incentives data...');

    this.IncentiveService.getIncentives(this.selectedline, this.selectedfactory, this.formattedDate as string).subscribe({
      next: (data) => {
        console.log('Incentives Data:', data[0].nAmount);
        this.incentiveAmount = data[0].nAmount;
        Swal.fire({
          title: 'Success',
          text: 'Incentives data loaded successfully.',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#0797a0'
        });
        // Handle the data as needed
      },
      error: (error) => {
        console.error('Error fetching incentives data:', error);
        console.error('Failed URL:', error.config.url); // Log the URL that was attempted
        // Handle the error as needed
        Swal.fire({
          title: 'Error',
          text: 'Failed to load incentives data. Please try again later.',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#f27474'
        });
      }
    });
  }
  subscribesection() {
    this.IncentiveService.getSection().subscribe({
      next: (data) => {
        // Bind the received data to sections
        this.sections = data;
        console.log('Data received:', this.sections);
      },
      error: (error) => {
        console.error('Error:', error);
      },
      complete: () => {
        console.log('Request completed');
      }
    });
  }
  

  onSelectionChange(event: any, nLineID: number): void {
    this.selectedline = nLineID;  // Set selected line ID from the second argument
    console.log('Selected nLineID:', nLineID);

    // Retrieve the selected section ID from the event
    const selectedSectionID = event.value;  // This is usually the nLineID selected in the dropdown
    // Find the selected section based on nLineID
    const selectedSection = this.sections.find(section => section.nLineID === selectedSectionID);
    
    // Check if the selected section is 'cutting'
    if (selectedSection && selectedSection.cSectionName.toLowerCase() === 'cutting') {
        // Filter jobs to show only those with 'bundling'
        this.filteredJobs = this.jobs.filter(job => job.cJobDescription.toLowerCase() === 'bundling');
    } else {
        // Show all jobs or reset the filter
        this.filteredJobs = [...this.jobs];
    }
}

  



}
