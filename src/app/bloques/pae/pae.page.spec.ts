import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PaePage } from './pae.page';

describe('PaePage', () => {
  it('lleva al buscador de lenguaje enfermero', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PaePage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('#item-lenguaje')?.textContent).toContain('Buscador de lenguaje enfermero');
    expect(el.textContent).not.toContain('Próximamente');
    expect(el.querySelector('#item-biblioteca')?.textContent).toContain('Mi biblioteca');
  });
});
