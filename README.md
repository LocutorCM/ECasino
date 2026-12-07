# ECasino

Casino social de entretenimiento con monedas ficticias, sin depósitos, retiros ni premios canjeables por dinero real.

## Plataformas
- Android (APK mediante GitHub Actions)
- macOS Monterey 12 o posterior (DMG mediante GitHub Actions)
- Aplicación web instalable (PWA)

## Estado inicial
Primera base funcional: lobby, saldo local persistente, tragamonedas, ruleta europea, blackjack y dados. El modo sin conexión funciona con almacenamiento local. El modo online (cuentas, sincronización, salas y ranking compartido) requiere configurar un proyecto Firebase propio y sus variables de entorno; no se simula una conexión real.

## Desarrollo
```bash
npm install
npm run dev
```

## Compilaciones
```bash
npm run build
npm run android:sync
npm run mac:dist
```

## Seguridad y economía
Las monedas son ficticias y no tienen valor monetario. No se admiten pagos, depósitos, retiros ni conversión a dinero real.
