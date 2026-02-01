import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OffStandardLeaderComponent } from './off-standard-leader.component';

describe('OffStandardLeaderComponent', () => {
  let component: OffStandardLeaderComponent;
  let fixture: ComponentFixture<OffStandardLeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OffStandardLeaderComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OffStandardLeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
