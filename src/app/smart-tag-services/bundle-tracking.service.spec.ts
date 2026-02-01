import { TestBed } from '@angular/core/testing';

import { BundleTrackingService } from './bundle-tracking.service';

describe('BundleTrackingService', () => {
  let service: BundleTrackingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BundleTrackingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
