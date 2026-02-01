import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BundleTrackingComponent } from './bundle-tracking.component';

describe('BundleTrackingComponent', () => {
  let component: BundleTrackingComponent;
  let fixture: ComponentFixture<BundleTrackingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BundleTrackingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BundleTrackingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
