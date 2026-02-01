import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import {FormControl, FormsModule, ReactiveFormsModule} from '@angular/forms';
import { PrintingService } from 'src/app/smart-tag-services/printing.service';


interface Label {
  CutLot: string;
  cBColor: string;
  cBSize: string;
  cBSticker: string;
  cBTRFID: string;
  cCutNo: string;
  cLayNo: string;
  cStyleNumber: string;
  cTrackingNumber: string;
  cYear: number;
  nBQty: number;
  nBTagNo: number;
  nBgbundle_nbr: number;
  cBuyer_Po?: string;
  shape?: string;
  code?: string;
  tag?: string;
  stk?: string;
  orastl?: string;
  cBgshade?: string;
}

interface City {
  name: string,
  code: string
}



@Component({
  selector: 'app-printing',
  templateUrl: './printing.component.html',
  styleUrls: ['./printing.component.css']
})


export class PrintingComponent implements OnInit {

  cutNums = new FormControl('');
  cutList: string[] = [];
  currentYear: number;

  
  public cutNumber: any; //CutNumber reader
  public CutNoDropdownList: any[] = []
  public LayNoDropdownList: any[] = []
  public bundlesDropdownList: any[] = []
  public fty: string = '';
  public selectAllFlag = false;

  constructor(private api: PrintingService) {

    this.currentYear = new Date().getFullYear();

   }

   cities!: City[];

    selectedCities!: City[];

  ngOnInit(): void {

    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        const user = JSON.parse(currentUser);
        this.fty = user.FactoryCode;
        
        console.log("Current fty:", this.fty);
    } else {
        console.error('No fty found in localStorage');
    }

    this.year = this.currentYear;
    this.getCuts();
    console.log("The current year: ", this.currentYear)

    this.cities = [
      {name: 'New York', code: 'NY'},
      {name: 'Rome', code: 'RM'},
      {name: 'London', code: 'LDN'},
      {name: 'Istanbul', code: 'IST'},
      {name: 'Paris', code: 'PRS'}
  ];
  }


  //Spinner
  public year: any;
  change(value: number): void {
    this.year = value;
    console.log('Selected year: ', this.year);
    this.cutList.splice(0, this.cutList.length);
    this.getCuts();

  }

  getCuts(){

    this.CutNoDropdownList.splice(0, this.CutNoDropdownList.length);
    const year = '2023';
    const fty = this.fty;
    console.log("Year from getCuts: ", this.year)
    this.api.getCuts(this.year, fty).subscribe(result => {
      console.log(result)
      console.log(result[0].cCutNo)

      for(let x = 0; x < result.length; x++){
        this.cutList.push(result[x].cCutNo)
      }

      for(let x = 0; x < result.length; x++){
        this.CutNoDropdownList.push( {  name: result[x].cCutNo } )
      }

      console.log("Cay no dropdown list:", this.CutNoDropdownList)
      //this.LayNoDropdownList = this.LayNoDropdownList.slice();
      this.CutNoDropdownList = [...this.CutNoDropdownList]
    })
  }


 
  public cutModel: any
  public layModel: any;
  public bundleModel: any;
  public selectedCutNumbers:any = []
  selectionChangedCut(event: any) {
    console.log('Selected items: ', event.value);  
    this.getLays(event.value);
  }

  selectionChangedLay(event: any){
    this.getBundles(event.value);
  }

  selectionChangedBundle(event: any){
    console.log("Bundle selected: ", event)
    console.log("Bundle Model from each: ", this.bundleModel)
    this.getLabels(event.value);
  }

   Cutconfig = {
    displayKey: "name", // key to be displayed
    search: true, // enable/disable search functionality
    height: '200px', // height of the dropdown
    placeholder: 'Select Lay Numbers', // placeholder text
    customComparator: () => 0, // custom comparator for sorting
    limitTo: 0, // limit the number of items to display
    moreText: 'more', // text to show when more items are selected
    noResultsFound: 'No results found!', // text to show when no items are found
    searchPlaceholder: 'Search Lay Numbers', // placeholder text for search input
    searchOnKey: 'name', // key on which search should be performed
    clearOnSelection: false, // clear the search input when an item is selected
    inputDirection: 'ltr' // direction of the dropdown
  };

   


  onCutNumberEnter(event:any){

  }

  getLays(cutArray: any){

    this.LayNoDropdownList.splice(0, this.LayNoDropdownList.length);
    let cutJsonArray = [];

    for(let x = 0; x < cutArray.length; x++){
      console.log("jjjjjjjjjjjjjjjj", cutArray[x].name)
      let obj = {
        "CutNumber": cutArray[x].name,
        "LayNumber": "0",
        "BundleNumber": "0"
        
      }

      cutJsonArray.push(obj)
    }

    console.log("fffffffffffffffff",cutJsonArray)

   let json = {
    "Type": "LAY",
    "Year": this.year,
    "Fty": this.fty,
    "Data": cutJsonArray
   } 

   this.api.getLays(json).subscribe(result => {
    console.log("JKJKJKJKJKJJKJKJ", result)

    for(let x = 0; x < result.length; x++){
      this.LayNoDropdownList.push( {  name: result[x].cLayNo } )
    }

    this.LayNoDropdownList = [...this.LayNoDropdownList]
   })


  }

  getBundles(layArray: any){

    this.bundlesDropdownList.splice(0, this.bundlesDropdownList.length);
    let layJsonArray = [];

    for(let x = 0; x < layArray.length; x++){
      console.log("dddddddd", layArray[x].name)
      let obj = {
        "CutNumber": "0",
        "LayNumber": layArray[x].name,
        "BundleNumber": "0"
        
      }

      layJsonArray.push(obj)
    }

    console.log("Lay json array: ", layJsonArray)

    let json = {
      "Type": "Bundle",
      "Year": this.year,
      "Fty": this.fty,
      "Data": layJsonArray
     }
     
     console.log("Bundle calling json: ", json)

     this.api.getBundles(json).subscribe(result => {
      console.log("WDWDWDWDWDWDWDWDW", result)

      for(let x = 0; x < result.length; x++){
        this.bundlesDropdownList.push( {name: result[x].nBgbundle_nbr})
      }

      this.bundlesDropdownList = [...this.bundlesDropdownList]
     })
  }

  public labelSetToPrint: any = []
  getLabels(bundles:any){
    this.labels.splice(0, this.labels.length);
    console.log("BUndles array length: ", bundles.length)
    let bundleArray = [];
    for(let x = 0; x < bundles.length; ++x){
      let obj = {
        "CutNumber": "0",
        "LayNumber": "0",
        "BundleNumber" : bundles[x].name
      }

      bundleArray.push(obj);
    }

    let json = {
      "Type": "Print",
      "Year": this.year,
      "Fty": this.fty,
      "Data": bundleArray
    }

    console.log("What's the json: ", json)

    this.api.getPrintLabels(json).subscribe( result => {
      console.log("Labels: ", result)
      this.labelSetToPrint = result;
      for(let x = 0 ; x < result.length; x++){
        console.log("The label: ", result[x])

        let labelJson: Label = {
          CutLot: result[x].CutLot,
          cBColor: result[x].cBColor,
          cBSize: result[x].cBSize,
          cBSticker: result[x].cBSticker,
          cBTRFID: result[x].cBTRFID,
          cCutNo: result[x].cCutNo,
          cLayNo: result[x].cLayNo,
          cStyleNumber: result[x].cStyleNumber,
          cTrackingNumber: result[x].cTrackingNumber,
          cYear: result[x].cYear,
          nBQty: result[x].nBQty,
          nBTagNo: result[x].nBTagNo,
          nBgbundle_nbr: result[x].nBgbundle_nbr,
          cBuyer_Po: result[x].cBuyer_Po,
          cBgshade: result[x].cBgshade
          
        }


        this.labels.push(labelJson)
      }

      this.labels = [...this.labels]
    })

  }

  print(){
    let zpl = '';
    for(let x = 0; x < this.labelSetToPrint.length; ++x){
      zpl += this.generateZpl(this.labelSetToPrint[x]);
    }

    this.printNew(zpl);
  }

  generateZpl(record:any){
    return `^XA^JZY^KL1^SZ2^PR4^MMT^XZ
^XA^PON^CF0,22^LH190,60  ; Shifted LH (Label Home) to the left by 50 units
 
^FO50,0^FDTAG ^FS
^FO100,0^FD : ${record.nBTagNo} ^FS
^FO270,0^FDLAY ^FS
^FO320,0^FD : ${record.cLayNo} ^FS
 
^FO50,30^FDCUT ^FS
^FO100,30^FD : ${record.cCutNo} ^FS
^FO270,30^FDLOT ^FS
^FO320,30^FD : ${record.CutLot} ^FS
 
^FO50,60^FDBUN ^FS
^FO100,60^FD : ${record.nBgbundle_nbr} ^FS
^FO270,60^FDQTY^FS
^FO320,60^FD : ${record.nBQty} ^FS

^FO270,90^FDSIZE^FS  ; Moved SIZE under QTY
^FO320,90^FD : ${record.cBSize}^FS ; Aligned the size value under QTY value
 
^FO50,90^FDSTL^FS
^FO100,90^FD : ${record.cStyleNumber} ^FS
 
^FO50,120^FDSHADE^FS
^FO100,120^FD : ${record.cBgshade} ^FS
 
^FO50,150^FDSTK ^FS
^FO100,150^FD : ${record.cBSticker}^FS
 
^FO50,180^FDCOL^FS
^FO100,180^FD : ${record.cBColor} ^FS
 
^FO50,210^FDRFID^FS
^FO100,210^FD : ${record.cBTRFID}^FS
 
^FO50,240^FDBPO^FS
^FO100,240^FD : ${record.cBuyer_Po}^FS

^FO50,270^FDTRKNo^FS
^FO120,270^FD : ${record.cTrackingNumber} ^FS

^FO50,300^FDPROD_CLASS^FS
^FO170,300^FD : ${record.cProductClassification} ^FS

^PQ1^XZ

 
 
\n`;
  }


  printNew = (label: any) => {
     
     
    const paragraphToPrint = document.getElementById('paragraph-to-print')?.innerText; 
  
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Print</title>
            <style>
              
              body { font-family: Arial, sans-serif; }
              p { font-size: 12pt; }
            </style>
          </head>
          <body>
            <p>${label}</p>
            
          </body>
          <script>
              // Automatically print the page 
                window.print();
                window.close();              
  
            </script>
        </html>
      `);
    } else {
      console.error('Failed to open print window');
    }
  };



  labels: Label[] = [
    
  ];

  getKeys(obj: any): string[] {
    return Object.keys(obj);
}





selectAllBundles() {

  if(this.selectAllFlag == false){
    this.labels.splice(0, this.labels.length);
  //this.bundleModel.splice(0, this.bundleModel.length);
  this.bundleModel = this.bundlesDropdownList.map(bundle => bundle); 
  console.log("Bundle model from select All ", this.bundleModel)

  let value = [];

  for(let x = 0; x < this.bundleModel.length; x++){
    value.push(this.bundleModel[x]);
  }
  console.log("Value: ", value)

  let obj = { value: value }

  this.selectionChangedBundle(obj);
    this.selectAllFlag = true;
  } 
  else {
    console.log("Select all flag is true")
    this.bundleModel.splice(0, this.bundleModel.length);
    this.labels.splice(0, this.labels.length);
    this.bundlesDropdownList = [...this.bundlesDropdownList]
    this.selectAllFlag = false;
  }
  
  
}





}
