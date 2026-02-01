import { TestBed } from '@angular/core/testing';

import { MasterJobService } from './master-job.service';

describe('MasterJobService', () => {
  let service: MasterJobService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MasterJobService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
