import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { MovieService } from './movie-service';

describe('MovieService', () => {
  let service: MovieService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MovieService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('propagates an HTTP error when loading movies fails', () => {
    let nextCount = 0;
    let receivedError: HttpErrorResponse | undefined;

    service.getMovies().subscribe({
      next: () => nextCount++,
      error: (error: HttpErrorResponse) => {
        receivedError = error;
      },
    });

    const request = httpTesting.expectOne(req =>
      req.method === 'GET' && req.url.split('?')[0] === 'https://api.themoviedb.org/3/discover/movie',
    );
    request.flush({ status_message: 'Unavailable' }, {
      status: 503,
      statusText: 'Service Unavailable',
    });

    expect(nextCount).toBe(0);
    expect(receivedError).toBeInstanceOf(HttpErrorResponse);
    expect(receivedError?.status).toBe(503);
  });
});
