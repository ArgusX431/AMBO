import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { DesdeCasoPage } from './desde-caso.page';
import { DatosLocalesService } from '../../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../../core/datos/datos-locales-falso';
import { PaeService } from '../../../core/servicios/pae.service';
import casos from '../../../../assets/contenido/casos.json';

const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('DesdeCasoPage (AMBO-308)', () => {
  let base: DatosLocalesFalso;
  let servidor: HttpTestingController;
  const casoId = (casos as { fichas: { id: string }[] }).fichas[1].id;

  beforeEach(() => {
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: DatosLocalesService, useValue: base },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ casoId }) } } },
      ],
    });
    servidor = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidor.verify());

  it('arma el PAE con el caso y abre el constructor', async () => {
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(DesdeCasoPage);
    fixture.detectChanges();
    await esperar();
    servidor.expectOne('assets/contenido/casos.json').flush(casos);
    await esperar();
    await esperar();
    const [p] = TestBed.inject(PaeService).planes();
    expect(p.datos.desdeCaso?.id).toBe(casoId);
    expect(navegar).toHaveBeenCalledWith(['/pae/plan', p.id], { replaceUrl: true });
  });

  it('en el navegador explica que hace falta la app instalada', async () => {
    base.disponible = false;
    const fixture = TestBed.createComponent(DesdeCasoPage);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#mensaje-caso')?.textContent).toContain('app instalada');
  });
});
