import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LineDetailsService } from 'src/app/smart-tag-services/line-details.service';
import { DatePipe } from '@angular/common';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-line-details',
  templateUrl: './line-details.component.html',
  styleUrls: ['./line-details.component.css'],
  providers: [DatePipe]
})
export class LineDetailsComponent implements OnInit {
  lineDetailsForm: FormGroup;
  lineStatusOptions = ['ON', 'OFF', 'LB'];
  lineIdOptions = [1, 2, 3, 4, 5, 6, 7];

  constructor(
    private fb: FormBuilder,
    private lineDetailsService: LineDetailsService,
    private datePipe: DatePipe
  ) {
    this.lineDetailsForm = this.fb.group({
      lDate: ['', Validators.required],
      nLineID: ['', Validators.required],
      lTtlEmp: ['', Validators.required],
      lMC: ['', Validators.required],
      lHlp: ['', Validators.required],
      lQc: ['', Validators.required],
      lHrsWkd: ['', Validators.required],
      lHr1: ['', Validators.required],
      lHr2: ['', Validators.required],
      lHr3: ['', Validators.required],
      lHr4: ['', Validators.required],
      lHr5: ['', Validators.required],
      lHr6: ['', Validators.required],
      lHr7: ['', Validators.required],
      lHr8: ['', Validators.required],
      lHr9: ['', Validators.required],
      lHr10: ['', Validators.required],
      lHr11: ['', Validators.required],
      lHr12: ['', Validators.required],
      lTtlQty: ['', Validators.required],
      lHrsProd: ['', Validators.required],
      lLneEff: ['', Validators.required],
      lLnePerf: ['', Validators.required],
      lOffTime: ['', Validators.required],
      lOffStd: ['', Validators.required],
      lStlDays: ['', Validators.required],
      lStatus: ['', Validators.required],
      lFty: ['', Validators.required],
      lLneFPlan: ['', Validators.required],
      lFrzePlan: ['', Validators.required]
    });
  }

ngOnInit(): void {
  this.lineDetailsService.token = this.lineDetailsService.assignToken();

  // Apply debouncing and avoid multiple API calls
  this.lineDetailsForm.get('lDate')?.valueChanges.pipe(
    debounceTime(500), // Wait for 500ms after the user stops typing
    distinctUntilChanged(), // Avoid sending the same value multiple times
    switchMap((date) => {
      const lineId = this.lineDetailsForm.get('nLineID')?.value;
      return this.fetchLineDetails(date, lineId);
    })
  ).subscribe();

  this.lineDetailsForm.get('nLineID')?.valueChanges.pipe(
    debounceTime(500), // Wait for 500ms after the user stops typing
    distinctUntilChanged(), // Avoid sending the same value multiple times
    switchMap((lineId) => {
      const date = this.lineDetailsForm.get('lDate')?.value;
      return this.fetchLineDetails(date, lineId);
    })
  ).subscribe();
}

async fetchLineDetails(date: string | null, lineId: number | null): Promise<void> {
  if (date && lineId) {
    const formattedDate = this.datePipe.transform(date, 'yyyy-MM-dd');
    if (formattedDate) {
      try {
        const data = await this.lineDetailsService.getLineDetails(lineId, formattedDate).toPromise();
        if (data.length === 0) {
          // Reset form values except for the selected date and line ID
          this.lineDetailsForm.reset({
            lDate: date,
            nLineID: lineId
          });
        } else {
          this.lineDetailsForm.patchValue(data[0]);
        }
      } catch (error) {
        console.error('Error fetching line details', error);
      }
    }
  }
}

onSubmit(): void {
  if (this.lineDetailsForm.valid) {
    const formValue = this.lineDetailsForm.value;
    formValue.lDate = this.datePipe.transform(formValue.lDate, 'yyyy-MM-dd');
    this.lineDetailsService.postLineDetails(formValue).subscribe(response => {
      console.log('Form submitted successfully', response);
    }, error => {
      console.error('Form submission failed', error);
    });
  }
}
}
