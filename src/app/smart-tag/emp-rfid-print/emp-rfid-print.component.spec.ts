import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmpRfidPrintComponent } from './emp-rfid-print.component';

describe('EmpRfidPrintComponent', () => {
  let component: EmpRfidPrintComponent;
  let fixture: ComponentFixture<EmpRfidPrintComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmpRfidPrintComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmpRfidPrintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
