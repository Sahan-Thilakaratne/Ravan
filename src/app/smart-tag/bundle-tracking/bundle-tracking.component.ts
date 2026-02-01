import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { BehaviorSubject, combineLatest, map, Observable, of, startWith, tap } from 'rxjs';
import { NotificationService } from 'src/app/core/services/notification.service';
import { StyleMasterBasic, Bundle } from 'src/app/shared/smarttag-models';
import { BundleTrackingService } from 'src/app/smart-tag-services/bundle-tracking.service';
import { StyleMasterService } from 'src/app/smart-tag-services/style-master.service';
import { DatePipe } from '@angular/common';
import { FormControl } from '@angular/forms';
import { UserClaimService } from 'src/app/smart-tag-services/user-claim.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import {MatDatepickerInputEvent} from '@angular/material/datepicker';


@Component({
  selector: 'app-bundle-tracking',
  templateUrl: './bundle-tracking.component.html',
  styleUrls: ['./bundle-tracking.component.css']
})

export class BundleTrackingComponent implements OnInit {
  breakpoint: number | undefined;
  styleMasterBasic$: Observable<StyleMasterBasic[]> | undefined;
  bundles: Bundle[] = [];
  dataSource: any;
  displayedColumns: string[] = ["Select", 'Style Number', 'Section Name', "Bundle Number", 'Job Description', 'Year'
    , 'Cut Number', 'Lay Number', 'Size', 'Color', 'Shade', 'Hour', 'Qty', 'Location', 'Scan Date', 'First Scan Date', 'TerminalID'];
  selectedBundels: any[] = [];
  minDate: Date | undefined;
  maxDate: Date | undefined;
  newScanDate: Date | undefined;
  selectedStyleNumber = 0;
  selectedStyleNumbern: string;
  filteredStyle$: Observable<StyleMasterBasic[]>;
  countryCtrl: FormControl;
  styleMasterBasicList: StyleMasterBasic[];
  searchQuery$ = new BehaviorSubject<string>('');
  selectedStyle: string;
  changeDateClaim: boolean;
  styleCode: number;

  //column filter values
  filterStyleNumberValue: string = '';
  filterSectionValue: string = '';
  filterBundleNumberValue: string = '';
  filterJobValue: string = '';
  filterYearValue: string = '';
  filterCutValue: string = '';
  filterLayValue: string = '';
  filterSizeValue: string = '';
  filterColorValue: string = '';
  filterShadeValue: string = '';
  filterHourValue: string = '';
  filterQtyValue: string = '';
  filterLocationValue: string = '';
  filterScanDateValue: string = '';
  filterFirstScanDateValue: string = '';
  filterTerminalValue: string = '';

  public styleSearchSubject = new BehaviorSubject<string>('');
  public styleSearch$ = this.styleSearchSubject.asObservable();


  

  constructor(private styleMasterService: StyleMasterService,
    private bundleTrackingService: BundleTrackingService,
    private notification: NotificationService,
    private cdRef: ChangeDetectorRef,
    private datePipe: DatePipe,
    private userClaimsService: UserClaimService,
    private authenticationService: AuthenticationService,
  ) {
    this.countryCtrl = new FormControl();
    this.countryCtrl.valueChanges.subscribe(value => {
      this.styleSearchSubject.next(value);
      this.selectedStyle = value;
      // this.loadData(this.selectedStyle);
      // this.filteredStyle$?.subscribe(x => {
      //   this.styleCode = x[0].nStyleCode;
      // });
    });

    
  }

  ngOnInit(): void {
    this.styleMasterBasic$ = this.styleMasterService.getStyleMasterBasicCached();
    this.breakpoint = (window.innerWidth <= 675) ? 1 : 3;

    this.filteredStyle$ = combineLatest([
      this.styleMasterBasic$,
      this.styleSearch$
    ]).pipe(
      map(([styleList, searchStyle]) => {
        const result = styleList.filter((f) => {
          return f.cStyleNumber.includes(searchStyle.toUpperCase()) ? f : null;
        })
        this.styleCode = result[0].nStyleCode;
        return result;
      })
    )
    this.maxDate = new Date();
    this.minDate = new Date();
    this.minDate.setDate(this.maxDate.getDate() - 2);
    let user = this.authenticationService.getCurrentUser();

    this.userClaimsService.getUserClaims(user.UserID, 1).subscribe((x: any) => {
      this.changeDateClaim = x['recordExists'];
      console.log(x);
      this.cdRef.detectChanges();
    }
    );

    
  }

  onResize(event: any) {
    this.breakpoint = (event.target.innerWidth <= 675) ? 1 : 3;
  }


  // selectStyle(event: Event) {
  //   this.loadBundleDetails((Number)((event.target as HTMLSelectElement).value));
  // }

  // loadData(style: string) {
  //   this.filteredStyle$?.subscribe(x => {
  //     this.loadBundleDetails(x[0].nStyleCode);
  //   });
  // }

  loadBundleDetails() {

      this.bundleTrackingService.getBundleTrackingByStyle(this.styleCode)
      .subscribe(bun => {
        this.bundles = bun;
        const filterList = bun.filter(x => new Date(x.dBTScanDate) < new Date());
        if (filterList.length > 0) {
          this.minDate = filterList.reduce((max, p) => p.dBTScanDate > max ? p.dBTScanDate : max, filterList[0].dBTScanDate);
        }
        this.dataSource = new MatTableDataSource(this.bundles);
        this.cdRef.detectChanges();
      });

    
  }

  selectAll(event: Event) {
    if (this.bundles.filter(x => x.isChecked).length < this.bundles.length) {
      for (let i = 0; i < this.bundles.length; i++) {
        this.bundles[i].isChecked = true;
      }
    }
    else {
      for (let i = 0; i < this.bundles.length; i++) {
        this.bundles[i].isChecked = false;
      }
    }
  }

  updateCheckedStatus(event: any, element: Bundle) {
    element.isChecked = !element.isChecked;
  }

  changeScanDate() {
    if (this.bundles.filter(f => f.isChecked).length == 0 || this.bundles.length == 0) {
      this.notification.openSnackBar('No item selected to change date')
    }
    else if (this.newScanDate == undefined) {
      this.notification.openSnackBar('Select Date to Change')
    }
    else {
      var bundleIds = this.bundles.filter(b => b.isChecked).map(function (a) { return a.nTranactionID; })
      this.selectedBundels = [];

      for (let i = 0; i < bundleIds.length; i++) {
        let tempObj = {
          tranactionId: bundleIds[i],
          scanDate: this.datePipe.transform(new Date(this.newScanDate), "yyyy-MM-dd")
        }
        this.selectedBundels.push(tempObj);
      }

      this.bundleTrackingService.updateScanDate(this.selectedBundels)
        .subscribe(x => {
          if (x.RecordsEffected > 0) {
            this.loadBundleDetails();
            this.newScanDate = undefined;
          }
        });
    }
  }

  filterDataSource() {
    const x =
      this.bundles.filter((c) => {
        return (c.cSectionName.toLowerCase().includes(this.filterSectionValue)
          && c.cStyleNumber.toLowerCase().includes(this.filterStyleNumberValue)
          && c.nBgbundle_nbr.toString().includes(this.filterBundleNumberValue)
          && c.cJobDescription.toLowerCase().includes(this.filterJobValue)
          && c.cYear.toString().toLowerCase().includes(this.filterYearValue)
          && c.cCutNo.toString().toLowerCase().includes(this.filterCutValue)
          && c.cLayNo.toString().toLowerCase().includes(this.filterLayValue)
          && c.cBSize.toString().toLowerCase().includes(this.filterSizeValue)
          && c.cBColor.toString().toLowerCase().includes(this.filterColorValue)
          && c.cBShade.toString().toLowerCase().includes(this.filterShadeValue)
          && c.nBTHour.toString().toLowerCase().includes(this.filterHourValue)
          && c.nTQty.toString().toLowerCase().includes(this.filterQtyValue)
          && c.cBTLocation.toString().toLowerCase().includes(this.filterLocationValue)
          && c.dBTScanDate.toString().toLowerCase().includes(this.filterScanDateValue)
          && c.dFirstScanDate.toString().toLowerCase().includes(this.filterFirstScanDateValue)
          && c.nTerminalID.toString().toLowerCase().includes(this.filterTerminalValue)
        )
      });
    this.dataSource = new MatTableDataSource(x);

  }



  //column filters
  filterStyleNumber(event: Event) {
    this.filterStyleNumberValue = (event.target as HTMLInputElement).value
      == null ? ''
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();
    // this.dataSource.filterPredicate = (data: Bundle, filter: string) => {
    //   return data.cStyleNumber.toString().startsWith(filter);
    //  };
    //  this.dataSource.filter = (event.target as HTMLInputElement).value;
  }
  filterSectionName(event: Event) {
    this.filterSectionValue = (event.target as HTMLInputElement).value
      == null ? ''
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();
  }
  filterBundleName(event: Event) {
    this.filterBundleNumberValue = (event.target as HTMLInputElement).value
      == null ? (event.target as HTMLInputElement).value
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();
  }
  filterJobDiscription(event: Event) {
    this.filterJobValue = (event.target as HTMLInputElement).value
      == null ? (event.target as HTMLInputElement).value
      : (event.target as HTMLInputElement).value.toLowerCase();
    this.filterDataSource();
  }
  filterYear(event: Event) {
    this.filterYearValue = (event.target as HTMLInputElement).value
      == null ? (event.target as HTMLInputElement).value
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();
  }
  filterCutNumber(event: Event) {
    this.filterCutValue = (event.target as HTMLInputElement).value
      == null ? (event.target as HTMLInputElement).value
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();

  }
  filterLayNumber(event: Event) {
    this.filterLayValue = (event.target as HTMLInputElement).value
      == null ? (event.target as HTMLInputElement).value
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();
  }
  filterSize(event: Event) {
    this.filterSizeValue = (event.target as HTMLInputElement).value
      == null ? (event.target as HTMLInputElement).value
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();
  }
  filterColor(event: Event) {
    this.filterColorValue = (event.target as HTMLInputElement).value
      == null ? (event.target as HTMLInputElement).value
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();
  }
  filterShade(event: Event) {
    this.filterShadeValue = (event.target as HTMLInputElement).value
      == null ? (event.target as HTMLInputElement).value
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();
  }
  filterHour(event: Event) {
    this.filterHourValue = (event.target as HTMLInputElement).value
      == null ? (event.target as HTMLInputElement).value
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();
  }
  filterQty(event: Event) {
    this.filterQtyValue = (event.target as HTMLInputElement).value
      == null ? (event.target as HTMLInputElement).value
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();
  }
  filterLocation(event: Event) {
    this.filterLocationValue = (event.target as HTMLInputElement).value
      == null ? (event.target as HTMLInputElement).value
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();
  }
  filterScanDate(event: MatDatepickerInputEvent<Date>) {
    const date = event.value != null ? this.datePipe.transform(new Date(event.value), "yyyy-MM-dd")?.toString(): '';
    this.filterScanDateValue = date == undefined ? '' : date;
    this.filterDataSource();
  }
  filterFirstScanDate(event: MatDatepickerInputEvent<Date>) {
    const date = event.value != null ? this.datePipe.transform(new Date(event.value), "yyyy-MM-dd")?.toString(): '';
    this.filterFirstScanDateValue = date == undefined ? '' : date;
    this.filterDataSource();
  }
  filterTerminalId(event: Event) {
    this.filterTerminalValue = (event.target as HTMLInputElement).value
      == null ? (event.target as HTMLInputElement).value
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();
  }
  
}
