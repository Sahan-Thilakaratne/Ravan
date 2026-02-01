import { ComponentFixture, TestBed } from "@angular/core/testing";
import { EmpRfidAssignmentComponent } from "./emp-rfid-assignment.component";

describe("EmpRfidAssignmentComponent", () => {
  let component: EmpRfidAssignmentComponent;
  let fixture: ComponentFixture<EmpRfidAssignmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EmpRfidAssignmentComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EmpRfidAssignmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
