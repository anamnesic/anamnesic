# ADR 0006 — Migração do `prototype-didactic-acai` para `chronokairo/agroflow`

- **Status:** Aceito
- **Data:** 2026-09-27
- **Decisores:** Time ChronoKairo
- **Tags:** `research`, `didactic-acai`, `agroflow`, `migracao`

---

## Contexto

O débito "Desmembramento e destinação de protótipos (TODO.md §4)" previa mover `prototype-didactic-acai` para `e-commerce` ou `support`. Apesar da descrição original ("gamificação educacional regional"), o protótipo é um app de gestão de distribuidora (pedidos, catálogo, fornecedores, entregas, pagamento) com bot de atendimento via WhatsApp, usado pelo Sítio Fazenda Nova Canaã (CAD Brasília) para vender sua produção.

## Decisão

1. **Extrair com histórico:** `apps/prototype-didactic-acai/` foi extraído com `git filter-repo` e mesclado no novo SaaS vertical `chronokairo/agroflow` como `apps/comercial/` (ADR-0001 do `agroflow`), preservando commits, autores e datas.
2. **Remover de `research/apps/prototype-didactic-acai`:** O diretório foi removido deste monorepo.

---

## Consequências

- **Positivas:**
  - O `research` deixa de abrigar um app de domínio comercial fora do escopo de P&D.
  - O app passa a conviver com o Agropeso (gestão de gado) no vertical `agroflow`, junto do tenant que o utiliza.
- **Negativas:**
  - Referências históricas a `apps/prototype-didactic-acai` nos ADRs 0001 e 0002 permanecem apenas como registro.
