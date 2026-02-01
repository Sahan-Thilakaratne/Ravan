import { Component, Input, OnInit, Output } from '@angular/core';
import { EventEmitter } from 'stream';

@Component({
  selector: 'app-main-loading',
  templateUrl: './main-loading.component.html',
  styleUrls: ['./main-loading.component.css']
})
export class MainLoadingComponent implements OnInit {


  @Input() visible: boolean = false; 
  
  constructor() { }

  ngOnInit(): void {
    
  }

}
