import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MasterLineComponent } from './master-line.component';

describe('MasterLineComponent', () => {
  let component: MasterLineComponent;
  let fixture: ComponentFixture<MasterLineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MasterLineComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MasterLineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
