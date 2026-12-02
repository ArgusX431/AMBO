import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, RouterLink, provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { CuentaPage } from './cuenta.page';

describe('CuentaPage', () => {
  let fixture: ComponentFixture<CuentaPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(CuentaPage);
    fixture.detectChanges();
  });

  it('tiene un acceso a la política de privacidad', () => {
    const router = TestBed.inject(Router);
    const urls = fixture.debugElement
      .queryAll(By.directive(RouterLink))
      .map((e) => router.serializeUrl(e.injector.get(RouterLink).urlTree!));
    expect(urls).toContain('/legal/privacidad');
    expect(urls).toContain('/legal/terminos');
    expect(fixture.nativeElement.textContent).toContain('Política de privacidad');
  });
});
