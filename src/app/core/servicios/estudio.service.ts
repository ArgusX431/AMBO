import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';
import { PaqueteFlashcards, PaquetePreguntas } from '../modelos/estudio';

/** Carga los datos de estudio desde assets/estudio, una sola vez por archivo. */
@Injectable({ providedIn: 'root' })
export class EstudioService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, Observable<unknown>>();

  flashcards(): Observable<PaqueteFlashcards> {
    return this.cargar<PaqueteFlashcards>('assets/estudio/flashcards.json');
  }

  preguntas(): Observable<PaquetePreguntas> {
    return this.cargar<PaquetePreguntas>('assets/estudio/preguntas.json');
  }

  protected cargar<T>(url: string): Observable<T> {
    let obs = this.cache.get(url) as Observable<T> | undefined;
    if (!obs) {
      obs = this.http.get<T>(url).pipe(
        catchError((error) => {
          this.cache.delete(url);
          return throwError(() => error);
        }),
        shareReplay(1),
      );
      this.cache.set(url, obs);
    }
    return obs;
  }
}
