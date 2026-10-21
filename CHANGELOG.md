# Changelog

Todas as mudanças notáveis de `research`.

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o versionamento [SemVer](https://semver.org/lang/pt-BR/).

## Como este arquivo é mantido

- `## [Não publicado]` acumula o que ainda não tem tag.
- Ao cortar uma tag de release, o bloco `[Não publicado]` vira a versão e um bloco vazio é criado no topo.
- Nomes de commits seguem [Conventional Commits](https://www.conventionalcommits.org/pt-br/): `feat(escopo):`, `fix(escopo):`, `docs:`, `refactor:`, `chore:`.

Tags existentes: `archive/literatus/main-v1`, `archive/literatus/luan-v1`.

## [Não publicado]

_Nada acumulado ainda._

### 2026-09

**Alterado**

- **architecture**: consolidar prototipos de P&D e migrar modulos de IA para chronokairo-ai (ADR-0001)
- **protecao-vitima**: remover 48 componentes shadcn orfaos e corrigir toolchain

**Documentação**

- **adr**: registrar debitos tecnicos remanescentes do TODO.md
- **research**: ADR-0002 absorção protecao-vitima e registro do app no README
- **research**: ADR-0003 absorcao de literatus e registro de duplicacao com prototype-literatus
- **research**: ADR-0004 absorcao de mastery e registro no README

**Manutencao**

- **research**: absorver chronokairo/literatus em apps/literatus com historico completo
- **research**: absorver mastery em apps/mastery com historico completo
- **research**: absorver protecao-vitima-amazonas em apps/protecao-vitima com historico completo
- **research**: mover mastery como linguacomp para chronokairo-projects (ADR-0005)
- **research**: preservar historico da branch main de literatus (graft sem copia de arquivos)

**Outros**

- Build ChronoKairo victim protection prototype with simulated operation flows

### 2026-08

**Adicionado**

- configure monorepo for frontend + backend execution
- upgrade backend to JDK 25 and Spring Boot 3.4.5

**Alterado**

- rebrand linguacomp to Chronokairo Mastery

**Documentação**

- add ADR-001 Angular 6 to 22 upgrade
- add concept, market, technical debt and upgrade analysis
- add project architecture and stack documentation

**Manutencao**

- **gitignore**: ignore build outputs, native libs, targets, node_modules, and keystore

**Outros**

- Sync: update local changes
- Sync: update local changes
- update

### 2026-07

**Manutencao**

- **research**: import additional apps into monorepo
- initial research monorepo (code imported from legacy repos)

### 2026-04

**Adicionado**

- add new institutional pages for Literatus, including Institucional, LiteratusMais, ParaEmpresas, and ProgramasInstitucionais with animations and responsive design

**Corrigido**

- add build tools for better-sqlite3 native bindings in Docker
- add cursosTecnicos.js data file and update gitignore
- comment out Header and spacer components, update home route to use MatriculaPage
- remove duplicate 'Portal do Aluno' link from Header component
- update Dockerfile to expose port 3000 and add healthcheck for production
- update import paths to include .js extension for cursosTecnicos
- update routing and links to point to new 'cursos-tecnicos-presenciais' path
- update site title and meta tags for Grupo Literatus Educacional

**Outros**

- Criar páginas Cursos Técnicos Presenciais e EAD
- Header: dropdowns idênticos ao site literatus.edu.br
- Redesign site com layout moderno e profissional UX/UI
- Refactor enrollment process: Update WhatsApp links, replace buttons with links for course registration, and create a new Matricula component for handling student enrollment steps.

### 2026-03

**Adicionado**

- add shared libraries for HTTP utilities, logging, validation, and database migrations

### 2026-01

**Adicionado**

- **static**: improve static file serving and MIME type handling

### 2025-12

**Adicionado**

- add Docker support with Docker Compose configuration and troubleshooting instructions
- add TypeScript dependency to pnpm-lock.yaml
- add assistant message to API on message update
- add build:docker script for streamlined Docker builds
- add chart generation for enrollment visualization in chat service
- add initial HTML structure and DOMPurify library for sanitization
- add multi-stage Dockerfile for Easypanel setup
- atualizar scripts de build e adicionar verificação de modelos Ollama
- create TODO.md for outlining improvements and technical debt in Athena server
- enhance conversation deletion by integrating API call
- enhance message processing with detailed instructions and unique statistics for courses and enrollments
- implement chart extraction from message content and update message handling
- implement timeout handling for Ollama API calls and add environment configuration
- migrate database implementation to sqlite3 and promisify methods for async support
- refactor database implementation to use lowdb for conversation management
- remove server tsconfig, add documentation for MCP server, and implement Tailwind CSS in client
- update dependencies and improve type safety in various services

**Corrigido**

- add .env file copy to Dockerfile and update env.ts path resolution
- add @types/node dependency in package.json and pnpm-lock.yaml
- add missing TypeScript dependency in package.json
- correct path for built files in Dockerfile and update start command
- correct path in build:docker script for server directory
- enhance SPA fallback routing by checking for static asset existence
- enhance static file handling by defining explicit MIME types and improving cache control
- enhance static file handling with improved development fallbacks and 404 responses
- ensure server dependencies are installed in Dockerfile
- improve SPA fallback routing by excluding API routes and static assets
- improve static file handling with enhanced debug logging and fallback mechanisms
- remove .env file copy from Dockerfile and update error handling in env.ts
- simplify static path resolution in setupStaticFiles function
- update CORS allowed origins to include new testing environment
- update Dockerfile to change start command to use server-dist path
- update Dockerfile to copy server and client dist files to correct locations
- update Dockerfile to correctly copy client dist files and adjust server dist path
- update Dockerfile to install server dependencies during build process
- update Dockerfile to install server dependencies separately and adjust file copying
- update OLLAMA_HOST for local development and Docker compatibility; enhance date handling in conversation retrieval
- update OLLAMA_HOST in .env to use host.docker.internal for container access
- update OLLAMA_HOST to use the new server URL
- update TOTVS API timeout setting to 5000ms
- update allowed origins for development in CORS configuration
- update build:docker script to include TypeScript compilation
- update import statement for App component to remove file extension
- update output directory to 'client-dist' in Vite config and static file setup
- update server and client configurations to use port 80 and reduce timeout settings
- update server start command in Dockerfile to run the built application
- update server start command in Dockerfile to use shell execution
- update static file paths for development fallback and adjust tsconfig exclusions

**Alterado**

- enhance Dockerfile structure and optimize build process for Easypanel
- remove debug log for chunk sending in NLP response generation
- simplify Dockerfile by removing multi-stage build and optimizing dependency installation
- simplify Dockerfile by removing multi-stage builds and consolidating installation steps
- streamline Dockerfile by consolidating server build steps and updating start command
- update Dockerfile for improved dependency installation and add .dockerignore
- update configuration files and project structure

**Manutencao**

- add PostCSS configuration with Tailwind CSS and Autoprefixer plugins

**Outros**

- Implement feature X to enhance user experience and fix bug Y in module Z
- Implement feature X to enhance user experience and optimize performance
- Merge pull request #1 from chronokairo/feat-nodocker
- Refactor code structure for improved readability and maintainability
- Refactor code structure for improved readability and maintainability

## Como gerar a próxima entrada

```bash
# 1. adicione a mudança ao bloco [Não publicado], por tipo
# 2. ao publicar a release, converta o bloco em versão:
git tag -a v0.1.0 -m "v0.1.0" && git push origin v0.1.0
# 3. crie a release no GitLab para publicar as notas
glab release create v0.1.0 --notes CHANGELOG.md --project https://gitlab.com/chronokairo/research
```

Branch padrão: `main` · Repositório: https://gitlab.com/chronokairo/research
