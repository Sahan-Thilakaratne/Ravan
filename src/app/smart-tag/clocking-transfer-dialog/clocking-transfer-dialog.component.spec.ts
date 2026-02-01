import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClockingTransferDialogComponent } from './clocking-transfer-dialog.component';

describe('ClockingTransferDialogComponent', () => {
  let component: ClockingTransferDialogComponent;
  let fixture: ComponentFixture<ClockingTransferDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClockingTransferDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClockingTransferDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
