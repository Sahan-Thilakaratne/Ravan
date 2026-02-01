import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClockingConfirmationDialogComponent } from './clocking-confirmation-dialog.component';

describe('ClockingConfirmationDialogComponent', () => {
  let component: ClockingConfirmationDialogComponent;
  let fixture: ComponentFixture<ClockingConfirmationDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClockingConfirmationDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClockingConfirmationDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
