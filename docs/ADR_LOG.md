# ADR Log — `chronokairo/research`

Decisões de arquitetura e evolução do laboratório de P&D e protótipos da ChronoKairo.

| ADR | Título | Data | Status |
| :--- | :--- | :---: | :---: |
| [ADR-0001](./adr/0001-consolidacao-prototipos-pesquisa-e-migracao-ia.md) | Consolidação de Protótipos de Pesquisa e Migração dos Módulos de IA | 2026-09-25 | Aceito |
| [ADR-0002](./adr/0002-absorcao-protecao-vitima-amazonas.md) | Absorção do protótipo Proteção à Vítima (Amazonas) em `apps/protecao-vitima` | 2026-09-25 | Aceito |
| [ADR-0003](./adr/0003-absorcao-literatus.md) | Absorção de `chronokairo/literatus` em `apps/literatus` (fork duplicado de `prototype-literatus`) | 2026-09-25 | Aceito |
| [ADR-0004](./adr/0004-absorcao-mastery.md) | Absorção de `mastery` em `apps/mastery` (EdTech, avaliação por competências) | 2026-09-25 | Substituído (ADR-0005) |
| [ADR-0005](./adr/0005-migracao-mastery-como-linguacomp-para-chronokairo-projects.md) | Migração do `mastery` como `linguacomp` para `chronokairo-projects` | 2026-09-26 | Aceito |
| [ADR-0006](./adr/0006-migracao-didactic-acai-para-agroflow.md) | Migração do `prototype-didactic-acai` para `chronokairo/agroflow` | 2026-09-27 | Aceito |

## Débitos técnicos abertos
- **Segredos versionados no laboratório (TODO.md §0):** Rotação de credenciais expostas em `apps/clinical/.env`, `apps/protecao-vitima/.openai/hosting.json` e senha literal em `apps/{literatus,prototype-literatus}/.github/IMPLEMENTACAO_COMPLETA.md`.
- **Desmembramento e destinação de protótipos (TODO.md §4):**
  - Manter no laboratório de P&D: `sacidata` (IoT de igarapés), `protecao-vitima` e `news`.
  - Mover `clinical` → `workmed` (domínio de saúde ocupacional).
  - Mover `literatus` + `prototype-literatus` → monorepo `ciesa` (são variantes do `site-ciesa`).
  - ~~`prototype-didactic-acai`~~: **Concluído** — migrado para `chronokairo/agroflow/apps/comercial` (ADR-0006).
  - ~~`mastery`~~: **Concluído** — migrado para `chronokairo-projects/linguacomp` (ADR-0005) e camada de inferência consolidada em `chronokairo-ai/tools/mastery-inference/` (ADR-0021 do ai).
- **UI local (TODO.md §3):** Componentes shadcn vendorizados em `protecao-vitima` devem migrar gradualmente para `@chronokairo/platform/ui`.


