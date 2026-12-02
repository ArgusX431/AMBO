import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, shareReplay, throwError } from 'rxjs';
import { Bandeja, PaqueteBandejas } from '../modelos/bandeja.model';

/** Lee assets/bandejas/bandejas.json (una sola vez). */
@Injectable({ providedIn: 'root' })
export class BandejasService {
  private readonly http = inject(HttpClient);
  private paquete$?: Observable<PaqueteBandejas>;

  obtenerBandejas(): Observable<Bandeja[]> {
    if (!this.paquete$) {
      this.paquete$ = this.http.get<PaqueteBandejas>('assets/bandejas/bandejas.json').pipe(
        catchError((error) => {
          this.paquete$ = undefined;
          return throwError(() => error);
        }),
        shareReplay(1),
      );
    }
    return this.paquete$.pipe(map((p) => p.bandejas));
  }

  obtenerBandeja(id: string): Observable<Bandeja | undefined> {
    return this.obtenerBandejas().pipe(map((lista) => lista.find((b) => b.id === id)));
  }
}
