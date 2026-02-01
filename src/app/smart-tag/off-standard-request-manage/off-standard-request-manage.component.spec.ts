import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OffStandardRequestManageComponent } from './off-standard-request-manage.component';

describe('OffStandardRequestManageComponent', () => {
  let component: OffStandardRequestManageComponent;
  let fixture: ComponentFixture<OffStandardRequestManageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OffStandardRequestManageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OffStandardRequestManageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
