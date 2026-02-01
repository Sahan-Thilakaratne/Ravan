import { TestBed } from '@angular/core/testing';

import { EmpRfidAssignmentService } from './emp-rfid-assignment.service';

describe('EmpRfidAssignmentService', () => {
  let service: EmpRfidAssignmentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EmpRfidAssignmentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
