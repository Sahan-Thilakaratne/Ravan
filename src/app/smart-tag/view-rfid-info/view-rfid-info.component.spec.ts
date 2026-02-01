import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewRFIDInfoComponent } from './view-rfid-info.component';

describe('ViewRFIDInfoComponent', () => {
  let component: ViewRFIDInfoComponent;
  let fixture: ComponentFixture<ViewRFIDInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViewRFIDInfoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewRFIDInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
