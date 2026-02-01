import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateMasterLineComponent } from './update-master-line.component';

describe('UpdateMasterLineComponent', () => {
  let component: UpdateMasterLineComponent;
  let fixture: ComponentFixture<UpdateMasterLineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UpdateMasterLineComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UpdateMasterLineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
