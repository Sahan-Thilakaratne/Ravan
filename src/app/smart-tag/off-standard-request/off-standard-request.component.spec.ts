import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OffStandardRequestComponent } from './off-standard-request.component';

describe('OffStandardRequestComponent', () => {
  let component: OffStandardRequestComponent;
  let fixture: ComponentFixture<OffStandardRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OffStandardRequestComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OffStandardRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
