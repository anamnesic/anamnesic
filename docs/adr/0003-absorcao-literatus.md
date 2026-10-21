# ADR 0003 — Absorção de `chronokairo/literatus` em `apps/literatus`

- **Status:** Aceito
- **Data:** 2026-09-25
- **Decisores:** Time ChronoKairo
- **Tags:** `research`, `literatus`, `consolidacao`, `duplicacao`, `fork`

---

## Contexto

`chronokairo/literatus` (privado, criado 2026-08-09, 289 arquivos) é rotulado "Sistema
Literatus - gestao educacional", com identidade de **Grupo Literatus Educacional**. É um
site institucional com páginas de cursos técnicos (presenciais e EAD), busca de cursos,
matrícula e área do aluno.

A branch default **não é `main`**: é **`luan`**.

## Decisão

1. **`apps/literatus`**, preservando as duas branches:
   - `luan` (default, 15 commits) materializada com histórico — merge `685545d`,
     pais `7d817ed` e `bc8e832`.
   - `main` (2 commits) preservada **sem cópia de arquivos** — merge `c0c60b6`,
     pais `685545d` e `4388827`. As duas divergiram em `89f6a4e` (2026-03-31) e
     `main` tem 1 commit exclusivo (`4388827`) que diverge em 315 arquivos e remove
     os docs de `.github/`.
   - Branches e tags: `archive/literatus/{luan,main}` e `{luan,main}-v1`.
2. **Nenhuma verificação de build.** O ambiente não possui `pnpm` nem `bun`, e este
   app usa lockfile `pnpm`. Registrado explicitamente como pendência, ao contrário do
   `protecao-vitima`, que foi validado com `npm test`, `typecheck`, `build` e `lint`.

## Achado: o app é um fork de `apps/prototype-literatus`

O repositório `apps/prototype-literatus` **já existia no `research`** e não é um projeto
diferente — é o mesmo código. Comparação por SHA-256, ignorando término de linha:

| Métrica | Valor |
| :--- | ---: |
| Caminhos em comum | 288 de 289 |
| Byte-idênticos | 61 |
| Idênticos ignorando CRLF vs LF | 287 |
| **Realmente diferentes** | **1** |

Das 227 diferenças aparentes, **226 eram apenas CRLF vs LF**: `literatus` usa LF e
`prototype-literatus` usa CRLF. A única divergência real é `client/src/App.jsx`, que em
`literatus` comenta o `<Header />`, comenta o spacer e troca a rota `/` do landing page
completo (`HeroSection`, `CategoryCards`, `FeaturedCourses`, `WhyChooseUs`, `CTASection`)
por `<MatriculaPage />`.

Os dois `package.json` declaram o mesmo nome, **`site-ciesa`**. A raiz `89f6a4e` não
existe em nenhum monorepo, então é um fork de linhagem independente, não uma cópia
histórica do mesmo repositório.

## Consequência: duplicação registrada

`apps/literatus` materializa 288 arquivos que já existem em `apps/prototype-literatus`.
Isso **aumenta** o monorepo em vez de consolidar. A diferença funcional real é de
configuração de homepage, não de produto.

Duas saídas possíveis, nenhuma aplicada aqui:

1. **Reduzir `apps/literatus` ao delta**: manter apenas `App.jsx` e tratar a diferença
   como configuração/variante de deployment do mesmo app.
2. **Remover a materialização e manter só o histórico**: o conteúdo já está no
   `prototype-literatus`; sobra o graft para linhagem.

**Nenhuma das duas foi feita** porque ambas destroem a capacidade de rodar a variante
do Grupo Literatus de forma autônoma, e a escolha depende de saber se as duas marcas
são deployments distintos em produção — o que o repositório não registra.

**Colisão de nome:** os dois apps declaram `site-ciesa` no `package.json`. Impede
qualquer workspace npm/pnpm único sem antes resolver o nome, e é a mesma classe de
problema registrada
no ADR-0002 do `ciesa`.
