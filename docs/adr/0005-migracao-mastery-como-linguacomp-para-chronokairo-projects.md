# ADR 0005 — Migração do `mastery` como `linguacomp` para `chronokairo-projects`

- **Status:** Aceito
- **Data:** 2026-09-26
- **Decisores:** Time ChronoKairo
- **Tags:** `research`, `mastery`, `linguacomp`, `chronokairo-projects`, `migracao`

---

## Contexto

Conforme registrado no [ADR-0004](./0004-absorcao-mastery.md), o projeto `mastery` (originalmente `linguacomp`) foi temporariamente absorvido no `research` em `apps/mastery/`.
Em alinhamento arquitetural com a reorganização de projetos e produtos externos/clientes, foi decidido transferir o projeto integralmente para a organização GitHub `chronokairo-projects` sob o seu nome original `linguacomp`.
Além disso, a camada de inferência de IA do projeto (`android/src-tauri/src/inference/*`) já foi absorvida na fonte única de IA (`chronokairo-ai/tools/mastery-inference/`, conforme ADR-0021 do `ai`).

## Decisão

1. **Criar e publicar o repositório:** Criado o repositório privado `chronokairo-projects/linguacomp` no GitHub (`https://github.com/chronokairo-projects/linguacomp`).
2. **Preservar 100% do histórico original:** O histórico completo de 8 commits (tip `15af439`, raiz `c128b5c`) foi enviado diretamente para as branches `main` e `master` do novo repositório, mantendo todos os 607 arquivos na raiz da árvore.
3. **Remover de `research/apps/mastery`:** O diretório `apps/mastery/` foi descontinuado e removido do monorepo `research`.

---

## Consequências

- **Positivas:**
  - O laboratório de P&D `research` fica desonerado de uma base legada Java/Angular/Android nativa de 607 arquivos que não pertence ao seu escopo atual.
  - Histórico git 100% íntegro e navegável no novo repositório dedicado `chronokairo-projects/linguacomp`.
