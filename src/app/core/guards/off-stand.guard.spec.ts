import { TestBed } from '@angular/core/testing';

import { OffStandGuard } from './off-stand.guard';

describe('OffStandGuard', () => {
  let guard: OffStandGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(OffStandGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
