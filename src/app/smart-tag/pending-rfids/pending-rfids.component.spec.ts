import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PendingRfidsComponent } from './pending-rfids.component';

describe('PendingRfidsComponent', () => {
  let component: PendingRfidsComponent;
  let fixture: ComponentFixture<PendingRfidsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PendingRfidsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PendingRfidsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
