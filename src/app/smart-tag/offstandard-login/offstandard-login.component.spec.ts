import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OffstandardLoginComponent } from './offstandard-login.component';

describe('OffstandardLoginComponent', () => {
  let component: OffstandardLoginComponent;
  let fixture: ComponentFixture<OffstandardLoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OffstandardLoginComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OffstandardLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
