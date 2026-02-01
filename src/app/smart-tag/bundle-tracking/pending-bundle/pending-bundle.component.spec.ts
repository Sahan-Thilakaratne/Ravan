import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PendingBundleComponent } from './pending-bundle.component';

describe('PendingBundleComponent', () => {
  let component: PendingBundleComponent;
  let fixture: ComponentFixture<PendingBundleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PendingBundleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PendingBundleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
