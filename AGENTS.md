<!-- BEGIN seb-harness:managed -->
<!-- BLOQUE GESTIONADO POR seb-harness. NO EDITAR: se actualiza en cada install.sh -->
# Gobernanza del Proyecto (`seb-harness`)

Este repositorio opera bajo **`seb-harness`** (SDD + Verificación Determinista).

## Fuentes de Verdad Base
1. **`docs/constitution.md`**: Ley suprema de arquitectura, stack, dominio y estilo (si no existe, ejecuta `seb-iniciador`).
2. **`MEMORY.md`**: Callejones sin salida, restricciones técnicas y decisiones históricas.

## Enrutamiento Operativo
- **Flujo SDD completo** (features, cambios de arquitectura, contratos públicos, nuevas dependencias o riesgo medio/alto): **lee `.agents/SEB-HARNESS.md` antes de actuar** y delega el control al binario `.seb/bin/seb` (`status`, `help`, `spec-next`, `plan-lock`, `verify`, `oneoff`).
- **Flujo Rápido (`FAST`)** (solo cambios menores de bajo riesgo, `<= 4` archivos y `<= 100` líneas por defecto, sin cambios de arquitectura/contratos/dependencias): **se inicia únicamente invocando el skill `seb-fast-task`** (`.agents/skills/seb-fast-task/SKILL.md`), que genera 2 artefactos acotados sellados y verificados con `.seb/bin/seb`.
<!-- END seb-harness:managed -->

## Instrucciones Propias del Proyecto

### Comandos Esenciales

```bash
nix develop                                         # Entorno Node.js 22 (NixOS)
npm run quality                                     # Build + Vitest + Stylelint
npm run build                                       # Libreria ES, UMD y CSS en dist/
npm test                                            # Suite Vitest (incluye DESIGN.md)
npm run lint:css                                    # Stylelint + plugin semiotic/*
npm run docs:build                                  # Compila sitio Astro en docs/dist/
node tools/docs-check/check-docs-site.js docs/dist  # Valida sitio Astro compilado
```

### Arquitectura (Vista Macro)

- **Stack:** JavaScript ES2022+ (cero dependencias en runtime), CSS con `@layer` y tokens `--sm-*`, Vite 6 (Library Mode), Astro 5 (`docs/`), Vitest 5 + `happy-dom`, Stylelint 18.
- **Estructura raiz:** `src/` (CSS y Web Components), `docs/` (workspace Astro, constitucion y guias), `tests/` (Vitest), `tools/` (plugin Stylelint y verificadores), `specs/` (artefactos SDD).
- **Estilo arquitectonico:** Design System agnostico de framework con distribucion dual (ESM + UMD + CSS), enfoque CSS-First para elementos sin estado y Web Components nativos SSR-safe.
- **Contratos automaticos:** `npm test` valida la coherencia entre `src/` y `DESIGN.md`; `npm run lint:css` impone reglas visuales de Semiotic Standard (`ignoreDisables: true`).

### Documentacion (Progressive Disclosure)

- **No leas toda la documentacion por adelantado.**
- Consulta unicamente el archivo que corresponda a tu tarea actual segun este mapa:

| Cuándo leer | Ruta |
| :--- | :--- |
| Antes de disenar cambios, tocar arquitectura o agregar dependencias | `docs/constitution.md` |
| Ante errores de entorno, trampas conocidas o deuda tecnica vigente | `MEMORY.md` |
| Al crear o modificar tokens, clases `.sm-*`, Web Components o API publica | `DESIGN.md` |
| Al consultar o modificar comportamiento funcional verificado | `docs/use-cases/README.md` |
| Al escribir tests en `tests/` o validar artefactos con `tools/` | `docs/testing/guia-testing-y-verificacion.md` |
| Al editar paginas, catalogo o scripts del sitio Astro en `docs/src/` | `docs/docs-site/guia-sitio-astro.md` |
