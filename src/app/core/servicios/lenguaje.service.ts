import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';
import { PaqueteOmaha } from '../modelos/omaha';

/** Carga los datos de lenguaje enfermero desde assets/lenguaje. */
@Injectable({ providedIn: 'root' })
export class LenguajeService {
  private readonly http = inject(HttpClient);
  private omaha$?: Observable<PaqueteOmaha>;

  /** Lee assets/lenguaje/omaha.json una sola vez. */
  cargarOmaha(): Observable<PaqueteOmaha> {
    if (!this.omaha$) {
      this.omaha$ = this.http.get<PaqueteOmaha>('assets/lenguaje/omaha.json').pipe(
        catchError((error) => {
          this.omaha$ = undefined; // si falló, que se pueda reintentar
          return throwError(() => error);
        }),
        shareReplay(1),
      );
    }
    return this.omaha$;
  }
}
