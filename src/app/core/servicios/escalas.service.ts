import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, shareReplay, throwError } from 'rxjs';
import { Escala, PaqueteEscalas } from '../modelos/escala.model';

/** Lee assets/escalas/escalas.json (una sola vez) y entrega las escalas. */
@Injectable({ providedIn: 'root' })
export class EscalasService {
  private readonly http = inject(HttpClient);
  private paquete$?: Observable<PaqueteEscalas>;

  obtenerEscalas(): Observable<Escala[]> {
    if (!this.paquete$) {
      this.paquete$ = this.http.get<PaqueteEscalas>('assets/escalas/escalas.json').pipe(
        catchError((error) => {
          this.paquete$ = undefined; // que se pueda reintentar
          return throwError(() => error);
        }),
        shareReplay(1),
      );
    }
    return this.paquete$.pipe(map((p) => p.escalas));
  }

  obtenerEscala(id: string): Observable<Escala | undefined> {
    return this.obtenerEscalas().pipe(map((escalas) => escalas.find((e) => e.id === id)));
  }
}
