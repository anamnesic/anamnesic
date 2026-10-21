# ADR 0004 — Absorção de `mastery` em `apps/mastery`

- **Status:** Aceito
- **Data:** 2026-09-25
- **Decisores:** Time ChronoKairo
- **Tags:** `research`, `edtech`, `mastery`, `harness`, `tauri`, `consolidacao`

---

## Contexto

`mastery` (transferido para `chronokairo-projects` como um dos ~24 repositórios "Projeto X",
mas identificado pelo usuário como pertencente ao domínio **educacional** da ChronoKairo)
é um produto próprio, não um site de cliente. 8 commits, 607 arquivos, 1 branch (`master`).

O commit `b4f88d4` revela a origem: `refactor: rebrand linguacomp to Chronokairo Mastery` —
o projeto nasceu como "linguacomp" e foi rebatizado. `docs/concept-analysis.md` descreve o
conceito atual:

> Plataforma de **avaliação educacional por competências** (competency-based assessment).
> Professores criam turmas, tarefas e rubricas. Alunos evoluem por competências, não por notas.
> [...] a execução atual é um CRUD acadêmico básico. Para ser competitivo, precisa evoluir de
> "gerenciador de rubricas" para "plataforma de desenvolvimento de competências com IA".

## Decisão

1. **Destino: `apps/mastery/`.** É explicitamente um protótipo em estágio de concept/execução
   básica ("CRUD acadêmico"), com sua própria auto-avaliação de imaturidade
   (`docs/technical-debt.md`, `docs/market-analysis-2026.md`). Bate com o mandato do
   `research`: "protótipos experimentais e novas verticais" — mesmo tratamento dado a
   `protecao-vitima` e `literatus`.
2. **Histórico preservado por graft**: `merge -s ours` + `read-tree --prefix`, merge
   `6def7ae`, pais `aaaac93` (research) e `15af439` (mastery). Raiz `c128b5c` ancestral de
   `HEAD`; conteúdo idêntico (607 arquivos). Única branch (`master`), sem trabalho perdido.
3. **Nenhuma verificação de build.** Stack heterogênea (Java/Spring Boot 3.4.5 + JDK 25,
   Angular 6→22 em migração, Android nativo, e um novo backend Rust/Tauri 2 em
   `android/src-tauri/`) — validar as quatro pilhas está fora do escopo desta absorção.

## Arquitetura em transição (registrado, não avaliado a fundo)

`docs/adr-002-harness-nvidia.md` descreve uma arquitetura nova em Rust/Tauri 2
(`src-tauri/src/harness/`: `ContextBuilder`, `SkillSelector`, `SessionPlanner`,
`MasteryEngine`, `ReviewScheduler`, `GoalInterpreter`, orquestrados por `MasteryHarness`) com
um `InferenceGateway` "AI-efficient by design" que só invoca LLM quando a lógica
determinística não basta. Essa reescrita já tem código real em `android/src-tauri/`, ao lado
da base legada Java/Angular/Android nativo. Não avaliei se o `InferenceGateway`/NVIDIA NIM
deveria migrar para `chronokairo-ai` pela regra 2 do `AGENTS.md` — fica como pendência, dado
que a arquitetura ainda está em transição e não é claro o que é definitivo.

## Segurança

Varredura por padrões de credencial (`sk-`, `AIza`, `ghp_`, `AKIA`, chaves privadas, `nvapi-`)
em `.rs`/`.java`/`.ts`/`.json`/`.properties`/`.env*`/`.yml`: nenhuma ocorrência. Nenhum `.env`
real versionado (apenas exemplos).

## Consequências

- Repositório de origem (`chronokairo-projects/mastery`) permanece até confirmação de deleção.
