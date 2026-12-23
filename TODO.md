# Prestigia — Estado y Pendientes

Última actualización: 2026-12-22

## Completado en Redes y Publicación Automática
- **Estructura semanal creada:** `social/calendario-semanal/` con carpetas diarias (`2026-12-22-prueba-martes` a `2026-12-27-domingo`), `plan.json`, `copy-facebook.txt` y `copy-instagram.txt`.
- **Mejora en publicador:** agregado `--text-file` en `scripts/publish_social.mjs` para publicar copies multilínea con emojis desde archivo sin problemas de consola.
- **Prueba en vivo exitosa (2026-12-22):**
  - Facebook (`Prestigia Suite`): `facebook_video` ID `1814689779616793`.
  - Instagram (`@prestigiasuite`): Reel ID `17993766636093975`.

## Completado y desplegado (`origin/main` · commit `f6be7b7`)
- **Video demo principal:** `public/videos/prestigia-demo-principal.mp4` conectado en `#video-demo` (`src/app/page.tsx`).
- **Vista General del Portal B2B:** `public/images/tour/00-portal-general.png` agregada arriba de las 9 pestañas en `#tour-sistema` (`src/app/page.tsx`).
- **Tour del Sistema (9 módulos):** capturas reales en `public/images/tour/01-contencion-privada.png` a `09-marca-sedes.jpg`, conectadas en `src/lib/landing-data.ts` y renderizadas en `src/app/page.tsx`.
- **Navbar:** ajustado ancho/espaciado en `src/app/page.tsx` para evitar recorte de `Agendar Llamada` al 100% de zoom.
- **Build verificado:** `npm.cmd run build` (37/37 rutas OK).

## Respaldo en Escritorio
- `C:\Users\brayan\OneDrive\Desktop\Material_Web_Prestigia\` contiene el video final y las 10 capturas originales (`00_Portal_General_Resumen.png` a `09_Reportes.jpg`).

## Siguiente / Pendientes
- [ ] Verificar en vivo en producción (`Ctrl + Shift + R`) que el video, las 10 imágenes y la barra superior se vean bien en escritorio y móvil.
- [ ] Crear `GEMINI.md` en la raíz para configurar las reglas automáticas y skills de Prestigia en cada chat nuevo.
- [ ] (Opcional) Limpiar archivos temporales sueltos en la raíz del repo si ya no se necesitan.
