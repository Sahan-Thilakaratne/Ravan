import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-numberpad',
  templateUrl: './numberpad.component.html',
  styleUrls: ['./numberpad.component.css']
})
export class NumberpadComponent implements OnInit,OnChanges {

  constructor() { }

  @Output() onSubmitInput:EventEmitter<void> = new EventEmitter();;
  @Output() onCancelInput:EventEmitter<void> = new EventEmitter();;
  @Input()  inputValue: string = ''; 
  @Output() inputValueChange = new EventEmitter<string>();
  @Output() keyPressChange:EventEmitter<void> = new EventEmitter();

  clickedButton : string = '';

  ngOnInit(): void {
  

  }

  numbers: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  input: string = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['inputValue']) {
      this.input = changes['inputValue'].currentValue;
    }
  }

  onNumberClick(number: number): void {
    this.input += number.toString(); 
    this.inputValueChange.emit(this.input); 
    this.keyPressChange.emit();
    this.clickedButton = number.toString();
  }

  onCancel(): void {
    this.input = ''; // Clear input
    this.inputValueChange.emit(this.input); 
    this.clickedButton = '';
  }

  onSubmit(): void {
    
    this.onSubmitInput.emit();
  
  }


  delete():void{

    let temp = '';

    for(let i=0;i<this.input.length-1;i++){
      temp += this.input[i];
    }

    this.input = temp;
    this.inputValueChange.emit(this.input); 
    this.clickedButton = '';

  }

}
