/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { OffStandardService } from './off-standard.service';

describe('Service: OffStandard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [OffStandardService]
    });
  });

  it('should ...', inject([OffStandardService], (service: OffStandardService) => {
    expect(service).toBeTruthy();
  }));
});
