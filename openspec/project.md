# Project Context

## Purpose
HospedaYa Research: herramienta interna de captura de datos para el estudio de mercado presencial de
hoteles y hospedajes independientes de La Florida–Ático (Caravelí, Arequipa). Su resultado es la
evidencia para decidir qué entra en el MVP comercial de HospedaYa (PMS). No es el producto comercial.

## Tech Stack
React 19, TypeScript strict, Vite, Tailwind CSS 4, Dexie (IndexedDB) + dexie-react-hooks,
vite-plugin-pwa (Workbox), lucide-react. Enrutado por hash. Despliegue estático en GitHub Pages.
Base técnica copiada de CebicheOS Research.

## Constraints
- Offline primero: todo funciona sin internet tras la primera carga; datos solo en el dispositivo.
- Sin backend, autenticación, multiusuario ni sincronización en la nube.
- Mobile-first (celular Android), alto contraste, áreas táctiles de 44 px o más, español (Perú).
- Privacidad: sin nombres de entrevistados, documentos, datos bancarios ni datos de huéspedes.
- No agregar funcionalidades que no justifiquen los objetivos de investigación.

## Conventions
- Conventional Commits en español, en minúscula, un commit por scope; `Refs: <change-id> #<task>`.
- Cada incremento en su rama y PR; nada directo a `main`.
- Cambios documentados en `openspec/changes/<id>/` y archivados al verificarse en un dispositivo real.
