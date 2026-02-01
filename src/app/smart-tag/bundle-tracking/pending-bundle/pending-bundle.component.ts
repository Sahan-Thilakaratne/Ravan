import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';
import { Bundle, PendingBundle, StyleMasterBasic } from 'src/app/shared/smarttag-models';
import { ReportService } from 'src/app/smart-tag-services/report.service';
import { StyleMasterService } from 'src/app/smart-tag-services/style-master.service';

@Component({
  selector: 'app-pending-bundle',
  templateUrl: './pending-bundle.component.html',
  styleUrls: ['./pending-bundle.component.css']
})
export class PendingBundleComponent implements OnInit {
  styleMasterBasic$: Observable<StyleMasterBasic[]>;
  filteredPendingStyle$: Observable<StyleMasterBasic[]>;
  pendingStyleCtrl: FormControl;
  public stylePendingSearchSubject = new BehaviorSubject<string>('');
  public stylePendingSearch$ = this.stylePendingSearchSubject.asObservable();
  selectedPendingStyle: string;
  dataSourcePending: any;
  pendingBundles: PendingBundle[];

  displayedPendingColumns: string[] = ["Style","Section","Operation","Bundle","Cut No","Lay No","Color","Shade","Qty"];
//  displayedPendingColumns: string[] = ["Style"];
   //column filter values
   filterStyleNumberValue: string = '';
   filterSectionValue: string = '';
   filterOperationValue: string ='';
   filterBundleNumberValue: string = '';
   filterCutValue: string = '';
   filterLayValue: string = '';
   filterColorValue: string = '';
   filterShadeValue: string = '';
   filterQtyValue: string = '';

  constructor(
    private styleMasterService: StyleMasterService,
    private reportService: ReportService,
  ) { 
    this.pendingStyleCtrl = new FormControl();
    this.pendingStyleCtrl.valueChanges.subscribe(value => {
      this.stylePendingSearchSubject.next(value);
      this.selectedPendingStyle = value;
    });
  }

  ngOnInit(): void {
    this.styleMasterBasic$ = this.styleMasterService.getStyleMasterBasicCached();
    this.filteredPendingStyle$ = combineLatest([
      this.styleMasterBasic$,
      this.stylePendingSearch$
    ]).pipe(
      map(([styleList, searchStyle]) => {
        const result = styleList.filter((f) => {
          return f.cStyleNumber.includes(searchStyle.toUpperCase()) ? f : null;
        })
        return result;
      })
    )
  }

  loadPendingData(){
    console.log(this.selectedPendingStyle);
    this.reportService.getPendingBundleReports(this.selectedPendingStyle)
      .subscribe((pendings)=>{
        this.pendingBundles = pendings;
        console.log(this.pendingBundles);
        this.dataSourcePending = new MatTableDataSource(this.pendingBundles);
      })
  }

  filterDataSource() {
    const x =
      this.pendingBundles.filter((c) => {
        return (c.CurrentLine.toLowerCase().includes(this.filterSectionValue)
          && c.CurrentJob.toLowerCase().includes(this.filterOperationValue)
          && c.cStyleNumber.toLowerCase().includes(this.filterStyleNumberValue)
          && c.nBgbundle_nbr.toString().includes(this.filterBundleNumberValue)
          && c.cCutNo.toString().toLowerCase().includes(this.filterCutValue)
          && c.cLayNo.toString().toLowerCase().includes(this.filterLayValue)
          && c.cBColor.toString().toLowerCase().includes(this.filterColorValue)
          && c.cBShade.toString().toLowerCase().includes(this.filterShadeValue)
          && c.nBQty.toString().toLowerCase().includes(this.filterQtyValue)
        )
      });
    this.dataSourcePending = new MatTableDataSource(x);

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

  filterOperation(event: Event) {
    this.filterOperationValue = (event.target as HTMLInputElement).value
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

  filterQty(event: Event) {
    this.filterQtyValue = (event.target as HTMLInputElement).value
      == null ? (event.target as HTMLInputElement).value
      : (event.target as HTMLInputElement).value.toString().toLowerCase();
    this.filterDataSource();
  }



}
