import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SharedService {
    factoryValue: any;

  constructor() { }

  setFactoryValue(value: string) {
    this.factoryValue = value;
  }

  getFactoryValue(): string {
    return this.factoryValue;
  }
}