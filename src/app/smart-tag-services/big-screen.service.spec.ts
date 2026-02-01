import { TestBed } from '@angular/core/testing';

import { BigScreenService } from './big-screen.service';

describe('BigScreenService', () => {
  let service: BigScreenService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BigScreenService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
