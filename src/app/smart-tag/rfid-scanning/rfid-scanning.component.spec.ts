import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RfidScanningComponent } from './rfid-scanning.component';

describe('RfidScanningComponent', () => {
  let component: RfidScanningComponent;
  let fixture: ComponentFixture<RfidScanningComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RfidScanningComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RfidScanningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
