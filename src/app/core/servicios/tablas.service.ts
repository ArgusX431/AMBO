import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, shareReplay, throwError } from 'rxjs';
import { PaqueteTablas, Tabla } from '../modelos/tabla.model';

/** Lee assets/tablas/tablas.json (una sola vez). */
@Injectable({ providedIn: 'root' })
export class TablasService {
  private readonly http = inject(HttpClient);
  private paquete$?: Observable<PaqueteTablas>;

  obtenerTablas(): Observable<Tabla[]> {
    if (!this.paquete$) {
      this.paquete$ = this.http.get<PaqueteTablas>('assets/tablas/tablas.json').pipe(
        catchError((error) => {
          this.paquete$ = undefined; // que se pueda reintentar
          return throwError(() => error);
        }),
        shareReplay(1),
      );
    }
    return this.paquete$.pipe(map((p) => p.tablas));
  }

  obtenerTabla(id: string): Observable<Tabla | undefined> {
    return this.obtenerTablas().pipe(map((tablas) => tablas.find((t) => t.id === id)));
  }
}
