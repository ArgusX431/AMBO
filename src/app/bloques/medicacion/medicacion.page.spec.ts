import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MedicacionPage } from './medicacion.page';

describe('MedicacionPage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('se crea', () => {
    const fixture = TestBed.createComponent(MedicacionPage);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});