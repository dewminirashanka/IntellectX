import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { BarterService } from './barter';
import { of } from 'rxjs';

describe('BarterService', () => {
  let service: BarterService;
  let httpClientSpy: any;

  beforeEach(() => {
    httpClientSpy = {
      get: () => of([]),
      post: () => of({})
    };
    TestBed.configureTestingModule({
      providers: [
        BarterService,
        { provide: HttpClient, useValue: httpClientSpy }
      ]
    });
    service = TestBed.inject(BarterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

