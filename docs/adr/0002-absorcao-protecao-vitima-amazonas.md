# ADR 0002 — Absorção do protótipo Proteção à Vítima (Amazonas) em `apps/protecao-vitima`

- **Status:** Aceito
- **Data:** 2026-09-25
- **Decisores:** Time ChronoKairo
- **Tags:** `research`, `verticais`, `geofencing`, `consolidacao`, `shadcn`, `toolchain`

---

## Contexto

O repositório `chronokairo/protecao-vitima-amazonas` (privado, 1 commit, 86 arquivos,
183 KB, criado em 2026-09-09) continha um protótipo funcional de central de proteção à
vítima: incidentes, geofencing, zonas de proteção, comunicação com a vítima e auditoria.
O código deriva da proposta comercial `Proposta_ChronoKairo_Protecao_Vitima_Amazonas.pdf`,
que **não está versionada** — é artefato externo ao repositório.

O que tem valor é `lib/domain.ts` (553 linhas), puro e sem React:

- `distanceMeters` (Haversine) e `minimumDistance` sobre todos os pares do caso.
- `hasZoneViolation` (zonas circulares) e `caseHealth`.
- `IncidentKind` = `proximity | panic | offline | zone`;
  `IncidentStatus` = `open | assigned | dispatched | closed`.
- `executeCommand`: máquina de estado pura, com **relógio injetado como argumento**,
  o que permite testes determinísticos.

## Decisão

1. **Destino: `apps/protecao-vitima/`.** O `research` é o lar declarado de "protótipos
   experimentais e novas verticais". Protection à vítima é uma vertical nova, e o shape
   bate com os vizinhos (`apps/clinical`, `apps/news`, `apps/prototype-didactic-acai`,
   `apps/prototype-literatus`, `apps/sacidata`).

2. **Não foi para `support`.** A sobreposição lexical é tentadora ("incidentes",
   "comunicação"), mas `support` é helpdesk/SAC/omnichannel (ChatZap, Chatwoot, tickets).
   Haversine, zonas de proteção e bloqueio de encerramento por violação ativa não têm
   relação com helpdesk; forçar o encaixe criaria uma dependência falsa.

3. **Histórico preservado por graft sem duplicação.** `merge -s ours` +
   `read-tree --prefix`, commit `536f340` com pais `d090c7b` e `5716445`. O SHA
   original permanece no grafo e os arquivos foram materializados uma única vez.

4. **48 dos 60 componentes `shadcn/ui` vendorizados eram órfãos** e foram removidos
   (`60da4c8`). Restam 12, apurados por fechamento de dependências sobre `./x` **e**
   `@/components/ui/x` a partir dos 7 realmente importados pelo produto
   (`checkbox`, `dialog`, `select`, `sheet`, `sidebar`, `table`, `tabs`), mais o
   fechamento interno (`button`, `input`, `separator`, `skeleton`, `tooltip`).
   86 → 38 arquivos.

## Defeitos pré-existentes corrigidos

- **`npm ci` não funcionava.** O `package-lock.json` estava fora de sincronia
  (`@emnapi/runtime` e `@emnapi/core` ausentes), e o README documentava `npm ci`.
- **A suíte de testes nunca executava.** `npm test` roda `node --test tests/*.test.mjs`,
  que importa `lib/domain.ts` diretamente. Em Node 22.22.1 o build não tem TypeScript
  compilado (`ERR_NO_TYPESCRIPT`), então a suíte morria antes de rodar — os 15 testes
  do domínio eram inacessíveis. `engines.node` foi corrigido de `>=22.13.0` para `>=24`
  e o README passou a declarar o requisito, já que o *type stripping* nativo é o que
  sustenta o teste. Verificado no 24.21.0: `process.features.typescript = strip`, 15/15.

Validação após as mudanças: `npm ci` do zero, `npm test` 15/15, `npm run typecheck`
limpo, `npm run build` completo, `oxlint` exit 0.

## Pendência: alinhamento com `@chronokairo/platform/ui`

A regra 1 do `AGENTS.md` determina `platform/ui` como fonte única de UI. **Este ADR não
cumpre a regra e registra isso como dívida consciente**, porque a troca não é mecânica:

- O `platform/ui` cobre apenas **4 dos 12** componentes necessários
  (`button`, `dialog`, `input`, `tooltip`).
- Faltam `checkbox`, `select`, `separator`, `skeleton`, `sheet`, `sidebar`, `table` e
  `tabs`. `sidebar`, `sheet` e `table` são primitivas estruturais, não folhas.
- Trocar `Button`/`Dialog` do shadcn pelos do platform exige verificar compatibilidade
  de API, não apenas reescrever o import.

Enquanto isso, os 12 componentes seguem vendorizados no app. Alinhá-los é trabalho
próprio, que não foi disfarçado de concluído nesta migração.

O mesmo se aplica à diretriz "quase zero-lib": o app ainda depende de `lucide-react`
(26 imports), `recharts`, `react-day-picker`, `input-otp` e `cmdk`.

## Promoção futura do domínio

`lib/domain.ts` é candidato a `platform` — Haversine, zonas circulares e distância
mínima sobre pares são primitivas que o IoT de `sacidata` e o `workmed` usariam. Não foi
promovido agora porque (a) o módulo hoje é um `.ts` acoplado ao shape do app, e (b)
promover exige extrair para um pacote com testes próprios, não arrastar arquivo.

## Questão em aberto

O protótipo está atrelado a uma proposta comercial cujo status é desconhecido a partir
do repositório (1 commit, sem registro de decisão). Se a proposta do Amazonas foi
descartada, este app é artefato de vendas e a consolidação serve apenas como arquivo
histórico — nesse caso convém marcá-lo como tal no README do app.
