import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PendingBundlesComponent } from './pending-bundles.component';

describe('PendingBundlesComponent', () => {
  let component: PendingBundlesComponent;
  let fixture: ComponentFixture<PendingBundlesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PendingBundlesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PendingBundlesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
