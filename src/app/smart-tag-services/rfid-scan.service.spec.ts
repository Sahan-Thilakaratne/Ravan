import { TestBed } from '@angular/core/testing';

import { RfidScanService } from './rfid-scan.service';

describe('RfidScanService', () => {
  let service: RfidScanService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RfidScanService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
