import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** AMBO-28: la base local no se copia a la nube ni a otro teléfono. */
const leer = (ruta: string) => readFileSync(resolve(process.cwd(), ruta), 'utf8');

describe('Android sin copia de seguridad de la base local (AMBO-28)', () => {
  it('el manifiesto desactiva la copia y apunta a las reglas', () => {
    const manifiesto = leer('android/app/src/main/AndroidManifest.xml');
    expect(manifiesto).toContain('android:allowBackup="false"');
    expect(manifiesto).toContain('android:fullBackupContent="@xml/backup_rules"');
    expect(manifiesto).toContain('android:dataExtractionRules="@xml/data_extraction_rules"');
  });

  it('las reglas excluyen la base y la clave en la nube y en la transferencia', () => {
    const reglas = leer('android/app/src/main/res/xml/data_extraction_rules.xml');
    for (const bloque of ['cloud-backup', 'device-transfer']) {
      const parte = reglas.split(`<${bloque}>`)[1].split(`</${bloque}>`)[0];
      expect(parte, bloque).toContain('domain="database"');
      expect(parte, bloque).toContain('domain="sharedpref"');
    }
    expect(leer('android/app/src/main/res/xml/backup_rules.xml')).toContain('domain="database"');
  });
});
