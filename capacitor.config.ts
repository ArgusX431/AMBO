import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.argusx431.ambo',
  appName: 'ambo',
  webDir: 'www',
  plugins: {
    CapacitorSQLite: {
      // Base local cifrada con SQLCipher (AMBO-26). La clave la genera la app y la guarda el plugin
      // en el almacenamiento seguro del sistema (Keystore en Android, Keychain en iOS).
      androidIsEncryption: true,
      iosIsEncryption: true,
      iosKeychainPrefix: 'ambo',
      iosDatabaseLocation: 'Library/CapacitorDatabase',
      androidBiometric: { biometricAuth: false },
      iosBiometric: { biometricAuth: false },
    },
  },
};

export default config;
