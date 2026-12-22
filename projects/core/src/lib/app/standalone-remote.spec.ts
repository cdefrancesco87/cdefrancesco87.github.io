import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideStandaloneRemote } from './standalone-remote';

describe('provideStandaloneRemote', () => {
  it('provides the router with the remote routes', () => {
    TestBed.configureTestingModule({
      providers: [provideStandaloneRemote([{ path: 'page', redirectTo: '' }])],
    });

    expect(TestBed.inject(Router).config.map((route) => route.path)).toEqual(['page']);
  });
});
