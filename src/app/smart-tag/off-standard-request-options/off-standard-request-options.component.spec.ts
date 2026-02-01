import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OffStandardRequestOptionsComponent } from './off-standard-request-options.component';

describe('OffStandardRequestOptionsComponent', () => {
  let component: OffStandardRequestOptionsComponent;
  let fixture: ComponentFixture<OffStandardRequestOptionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OffStandardRequestOptionsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OffStandardRequestOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
