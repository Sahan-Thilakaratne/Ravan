import { TestBed } from '@angular/core/testing';

import { LineDetailsService } from './line-details.service';

describe('LineDetailsService', () => {
  let service: LineDetailsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LineDetailsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
