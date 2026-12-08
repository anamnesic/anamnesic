![Anamnesic Logo](logo.svg)

# 🦷 Anamnesic — ERP para Clínicas Odontológicas — MVP

Monorepo do **Anamnesic** — parte do ecossistema **ChronoKairo AI**. Consumido pelos apps da org `chronokairo-ai` para as verticais clínicas.

> Plataforma para clínicas de todas as especialidades, começando pela **saúde ocupacional** (em produção na Audiomed) e expandindo para odontologia, clínicas gerais, terapias, estética, laboratório, imagem e veterinária.

## 📦 Frontend Unificado

Este repositório é o **frontend único** (`@anamnesic/front`) que consome os pacotes compartilhados do monorepo `chronokairo-ai/monorepo`:

| Pacote | Nome npm | Função |
|--------|----------|--------|
| `@anamnesic/core` | Auth, multi-tenant, agenda, fila/recepção, faturamento Pix, assinatura PAdES/A1 |
| `@anamnesic/forms` | Motor de anamnese dinâmica por JSON Schema |
| `@anamnesic/ui` | Design system e componentes compartilhados |

Todos são consumidos como dependências via Git do monorepo `chronokairo-ai/monorepo`.

---

## Visão Geral (Plataforma Base)

### Formas de rodar
- [x] Na nuvem do Anamnesic — Grátis para MEI, começar em minutos no navegador ou como app
- [ ] Auto-hospedado — Grátis, código aberto em breve
- [ ] Para empresas — Fale conosco (redes de clínicas, implantação, suporte)

### Recursos transversais (todos os dias, todas as verticais)
- [x] Painéis por sala — fila e fluxo por posto de atendimento, atualizados sem recarregar
- [x] Offline com sincronização — salas seguem registrando sem internet, reenviam na ordem quando volta
- [x] Web e aplicativo — mesmo sistema no navegador e como PWA (atualização automática)
- [x] Faturamento por empresa — atendimentos agrupados por contrato e período, relatórios exportáveis
- [ ] PGR, PCMSO e eSocial — S-2220 (confirmado), S-2210 e S-2240 (em implantação)
- [ ] Acessos e auditoria — perfis por papel, trilha de emissões e alterações, isolamento entre clínicas

---

## Verticais por Especialidade

### 1. Saúde Ocupacional — EM PRODUÇÃO
Atendimento B2B com ASO digital, PGR, PCMSO e eSocial (S-2220).
- Triagem e identificação do trabalhador
- Protocolo da função — checklist de exames e regras
- Distribuição por sala — fila em tempo real conforme exames programados
- Consolidação de laudos — pareceres do médico
- Emissão digital — ASO com QR de verificação e S-2220 em XML

### 2. Odontologia — EM DESENVOLVIMENTO
Odontograma e planos de tratamento por dente e face.
- Odontograma — status por dente, tratamento histórico, medições periodontais
- Planos de tratamento — procedimentos CDT-codificados, consentimentos assinados
- Faturamento — honorários por procedimento, claims de seguro, ledger do paciente
- Imagem — armazenamento de bitewing, panorâmica, escaneamento 3D com anotações
- Relatórios — produção diária, contas a receber, listas de recall

### 3. Clínicas e Especialidades — PLANEJADO
Clínica geral, pediatria, dermatologia, ginecologia e oftalmologia.
- Recepção e cadastro de pacientes
- Triagem clínica
- Consulta médica com prontuário
- Receita digital
- Formulários de anamnese configuráveis por especialidade

### 4. Terapias e Reabilitação — PLANEJADO
Fisioterapia, psicologia, fonoaudiologia e TEA.
- Pacotes de sessões
- Agenda recorrente
- Evolução do paciente

### 5. Estética e Harmonização — PLANEJADO
Mapa facial e corporal, registro de antes e depois, termos assinados digitalmente.
- Mapa facial e corporal
- Registro de antes e depois (fotos)
- Termos de consentimento assinados digitalmente
- Prontuário estético

### 6. Laboratório e Imagem — PLANEJADO
Pedido, coleta ou exame, laudo e liberação, com integração a equipamentos.
- Pedido de exame
- Coleta/agendamento de coleta
- Laudo e liberação
- Integração com equipamentos de laboratório/imagem

### 7. Veterinária — PLANEJADO
Tutor e animal como cadastros próprios, vacinas e internação.
- Cadastro de tutores e animais
- Vacinas e carteira de vacinação
- Internação
- Prontuário veterinário

### 8. Portal do Paciente e da Empresa — PLANEJADO
Um só acesso para agendar, baixar exames e receitas ou, no RH, os ASOs.
- Agendamento de consultas/exames pelo paciente
- Download de exames e receitas
- Portal do RH — acesso aos ASOs dos colaboradores
- Autenticação de paciente e empresa

---

## O que é o MVP?

O MVP cobre apenas o essencial para a clínica **abrir as portas, atender pacientes e receber**. Sem módulos avançados, sem integrações complexas. Foco em resolver os 3 problemas centrais de qualquer clínica:

> **1. Quem está agendado hoje?**
> **2. O que foi feito no paciente?**
> **3. A clínica está recebendo o que deve?**

## Módulos do MVP

### 1. 👤 Cadastro de Pacientes
O mínimo necessário para identificar e tratar o paciente.
**Campos obrigatórios:** Nome completo, CPF, Data de nascimento, Telefone (WhatsApp preferencial), E-mail, Alergias e observações de saúde relevantes.
**Funcionalidades:** Cadastrar, editar e buscar pacientes; Campo de observações livres; Status: Ativo / Inativo; Histórico de consultas vinculado ao cadastro.

### 2. 📅 Agenda
O coração da operação diária.
**Funcionalidades:** Visualização diária e semanal por dentista; Agendar consulta (paciente, data, horário, dentista, procedimento, duração); Status da consulta: Agendado → Confirmado → Realizado → Cancelado / Falta; Bloqueio de horários (almoço, reunião, folga); Busca de próximo horário disponível; Editar e cancelar agendamentos com registro do motivo.

### 3. 📋 Prontuário Básico
Registro clínico mínimo para continuidade do tratamento.
**Funcionalidades:** Odontograma digital; Plano de tratamento simples; Evolução clínica por consulta; Emissão de receita e atestado em PDF; Upload de imagens e radiografias por consulta.

### 4. 💰 Financeiro Básico
Controle do que entra e sai, sem complexidade contábil.
**Funcionalidades:** Lançamento de receitas por consulta (valor, forma de pagamento, status: Pago / Pendente); Formas de pagamento: dinheiro, PIX, cartão débito, cartão crédito, convênio; Lançamento de despesas; Categorias de despesa: Aluguel, Materiais, RH, Equipamentos, Outros; Fluxo de caixa simples; Relatório mensal de receita x despesa; Controle de parcelas de tratamento.

### 5. 📦 Estoque Mínimo
Apenas para não ficar sem material crítico.
**Funcionalidades:** Cadastro de produtos com quantidade em estoque e estoque mínimo; Registrar entrada (compra) e saída (uso em procedimento); Alerta visual de itens abaixo do mínimo.

### 6. 👥 Usuários e Acesso
Controle básico de quem acessa o quê.
**Perfis:** Administrador, Dentista, Recepcionista.
**Funcionalidades:** Cadastro de usuários com login e senha; Permissões por perfil pré-definido; Log básico de acessos.

---

## O que fica de fora do MVP

| Funcionalidade | Motivo |
|---|---|
| Lembretes automáticos WhatsApp/SMS | Requer integração com API externa |
| Agendamento online | Requer portal público |
| NFS-e / Nota Fiscal | Requer integração com prefeitura e certificado digital |
| Gestão de convênios e TISS | Complexidade regulatória elevada |
| Módulo de RH completo | Baixa prioridade inicial |
| Módulo de laboratório | Pode ser gerenciado manualmente no início |
| CRM e marketing | Não é essencial para operar |
| Dashboard com BI | Relatório simples supre a necessidade |
| Multi-unidade | Para clínicas com mais de 1 unidade |
| Portal do paciente | Boa experiência, mas não obrigatória |

---

## Roadmap sugerido pós-MVP

```text
MVP (Mês 1–3)
├── Pacientes
├── Agenda
├── Prontuário Básico
├── Financeiro básico
└── Estoque mínimo

Fase 2 (Mês 4–6)
├── Lembretes automáticos WhatsApp
├── Emissão de NFS-e
├── Repasse a dentistas
└── Anamnese estruturada + assinatura digital

Fase 3 (Mês 7–12)
├── Convênios e faturamento TISS
├── Portal do paciente
├── CRM e campanha de reativação
├── Relatórios avançados e BI
└── Multi-unidade
```

---

## Tecnologia

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Zustand |
| Banco de dados | Firebase (Firestore, Auth, Storage) |
| Build | Vite + SWC |
| Linguagem | JavaScript (migração para TypeScript em andamento) |
| Implantação | Firebase Hosting / Docker Compose (self-hosted) |

---

## Monorepo ChronoKairo AI

Este repositório faz parte do monorepo `chronokairo-ai/monorepo` que contém:

| Pacote | Nome npm | Propósito |
|--------|----------|-----------|
| `packages/anamnesic-core` | `@anamnesic/core` | Auth, multi-tenant, agenda, fila/recepção, faturamento Pix, assinatura PAdES/A1 |
| `packages/anamnesic-forms` | `@anamnesic/forms` | Motor de anamnese dinâmica por JSON Schema |
| `packages/anamnesic-ui` | `@anamnesic/ui` | Design system e componentes compartilhados do Anamnesic |

| App | Nome npm | Propósito |
|--------|----------|-----------|
| `apps/sst` | — | tpt-doctor — Medicina Ocupacional (B2B, eSocial, ASO, PGR, PCMSO) |
| `apps/odonto` | — | Oradent — Odontologia (Odontograma, planos por dente/face) |
| `apps/clinic` | — | Clinicdesk — Policlínica, Clínica Geral e Especialidades Médicas |
| `apps/therapy` | — | Chironium — Sessões Recorrentes e Reabilitação (Fisio, Psicologia, Fono, TEA) |
| `apps/vet` | — | OpenVPM — Clínicas Veterinárias (Modelo Tutor → Pet, vacinas, internação) |
| `apps/portal` | — | Portal unificado do Paciente / Empresa (agendamento, exames, ASOs, Pix) |
| `apps/aesthetics` | — | Estética e Harmonização (Mapa facial/corporal, antes/depois, termos PAdES) |
| `apps/diagnostics` | — | Laboratório de Análises Clínicas e Diagnóstico por Imagem (Laudos, coleta, DICOM) |

---

## Estimativa de esforço

| Módulo | Complexidade | Prioridade |
|---|---|---|
| Cadastro de Pacientes | Baixa | 🔴 Crítico |
| Agenda | Média | 🔴 Crítico |
| Prontuário Básico | Média | 🔴 Crítico |
| Financeiro Básico | Média | 🔴 Crítico |
| Estoque Mínimo | Baixa | 🟡 Importante |
| Usuários e Acesso | Baixa | 🔴 Crítico |

> ✅ **Com esses 6 módulos a clínica já consegue:** agendar pacientes, registrar o que foi feito, cobrar pelos serviços, saber se está lucrando e não faltar material básico. Todo o resto é evolução.

---

*MVP v1.0 — Fevereiro 2025*
