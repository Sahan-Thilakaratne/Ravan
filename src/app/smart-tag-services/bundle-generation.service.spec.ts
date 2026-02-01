/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { BundleGenerationService } from './bundle-generation.service';

describe('Service: BundleGeneration', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [BundleGenerationService]
    });
  });

  it('should ...', inject([BundleGenerationService], (service: BundleGenerationService) => {
    expect(service).toBeTruthy();
  }));
});
