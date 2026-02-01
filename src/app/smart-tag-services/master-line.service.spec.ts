/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { MasterLineService } from './master-line.service';

describe('Service: MasterLine', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MasterLineService]
    });
  });

  it('should ...', inject([MasterLineService], (service: MasterLineService) => {
    expect(service).toBeTruthy();
  }));
});
