import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserRolesDeleteComponent } from './user-roles-delete.component';

describe('UserRolesDeleteComponent', () => {
  let component: UserRolesDeleteComponent;
  let fixture: ComponentFixture<UserRolesDeleteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserRolesDeleteComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserRolesDeleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
