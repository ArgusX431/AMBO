import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';
import { PaqueteGlosario } from '../modelos/glosario';

/** Carga assets/glosario/glosario.json una sola vez. */
@Injectable({ providedIn: 'root' })
export class GlosarioService {
  private readonly http = inject(HttpClient);
  private glosario$?: Observable<PaqueteGlosario>;

  cargar(): Observable<PaqueteGlosario> {
    if (!this.glosario$) {
      this.glosario$ = this.http.get<PaqueteGlosario>('assets/glosario/glosario.json').pipe(
        catchError((error) => {
          this.glosario$ = undefined;
          return throwError(() => error);
        }),
        shareReplay(1),
      );
    }
    return this.glosario$;
  }
}
