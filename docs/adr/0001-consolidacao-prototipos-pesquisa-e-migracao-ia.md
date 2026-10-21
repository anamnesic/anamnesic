# ADR 0001 — Consolidação de Protótipos de Pesquisa e Migração dos Módulos de IA

- **Status:** Aceito
- **Data:** 2026-09-25
- **Decisores:** Time ChronoKairo
- **Tags:** `research`, `p&d`, `iot`, `prototipos`, `ai`, `consolidacao`

---

## Contexto

O repositório `chronokairo/research` abrigava protótipos experimentais heterogêneos:
- Aplicações de IA (`research`/RAG com MCP e `nvidia-llm-ranking`).
- Protótipos de IoT e ambientais (`sacidata`).
- Protótipos clínicos (`clinical`).
- Protótipos didáticos e de portal (`prototype-didactic-acai`, `prototype-literatus`, `news`).

Pelas diretrizes de `AGENTS.md`, todo esforço de inteligência artificial (RAG, MCP, ranking, LLMs) deve viver centralizado no repositório `chronokairo-ai`.

## Decisão

1. **Migração de IA:** Transferir as capacidades de `apps/research` e `apps/nvidia-llm-ranking` para `chronokairo-ai/tools/` (ADR-0013 do `ai`), removendo-as deste repositório para evitar duplicação e drift de código.
2. **Preservação de P&D:** Manter `chronokairo/research` como o hub oficial de protótipos de P&D não-IA (IoT, biometria experimental, novas verticais).
3. **Estrutura mantida em `apps/`:**
   - `sacidata`: Monitoramento IoT de igarapés.
   - `clinical`: Prontuário clínico experimental.
   - `prototype-didactic-acai`: Gamificação educacional regional.
   - `prototype-literatus`: Portal de conteúdos e acadêmico.
   - `news`: Curadoria de notícias.
