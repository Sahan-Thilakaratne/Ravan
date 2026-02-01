import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OffStandardUserPendingComponent } from './off-standard-user-pending.component';

describe('OffStandardUserPendingComponent', () => {
  let component: OffStandardUserPendingComponent;
  let fixture: ComponentFixture<OffStandardUserPendingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OffStandardUserPendingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OffStandardUserPendingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
