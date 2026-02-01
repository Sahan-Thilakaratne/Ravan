import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaveProgressComponent } from './save-progress.component';

describe('SaveProgressComponent', () => {
  let component: SaveProgressComponent;
  let fixture: ComponentFixture<SaveProgressComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SaveProgressComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SaveProgressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
