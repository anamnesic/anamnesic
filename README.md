# 🦷 ERP Clínica Odontológica — MVP
### Versão Mínima para Operação

---

## O que é o MVP?

O MVP cobre apenas o essencial para a clínica **abrir as portas, atender pacientes e receber**. Sem módulos avançados, sem integrações complexas. Foco em resolver os 3 problemas centrais de qualquer clínica:

> **1. Quem está agendado hoje?**
> **2. O que foi feito no paciente?**
> **3. A clínica está recebendo o que deve?**

---

## Módulos do MVP

### 1. 👤 Cadastro de Pacientes
O mínimo necessário para identificar e tratar o paciente.

**Campos obrigatórios:**
- Nome completo
- CPF
- Data de nascimento
- Telefone (WhatsApp preferencial)
- E-mail
- Alergias e observações de saúde relevantes

**Funcionalidades:**
- Cadastrar, editar e buscar pacientes
- Campo de observações livres (alergias, medicamentos, avisos)
- Status: Ativo / Inativo
- Histórico de consultas vinculado ao cadastro

**Fora do MVP:** portal do paciente, anamnese estruturada, foto, indicação, LGPD avançado.

---

### 2. 📅 Agenda
O coração da operação diária.

**Funcionalidades:**
- Visualização diária e semanal por dentista
- Agendar consulta: paciente, data, horário, dentista, procedimento, duração
- Status da consulta: Agendado → Confirmado → Realizado → Cancelado / Falta
- Bloqueio de horários (almoço, reunião, folga)
- Busca de próximo horário disponível
- Editar e cancelar agendamentos com registro do motivo

**Fora do MVP:** lembretes automáticos por WhatsApp/SMS, sala de espera digital, lista de espera, agendamento online pelo paciente.

---

### 3. 📋 Prontuário Básico
Registro clínico mínimo para continuidade do tratamento.

**Funcionalidades:**
- Odontograma digital (marcação de condições e procedimentos por dente)
- Plano de tratamento simples: lista de procedimentos planejados com status (Pendente / Realizado)
- Evolução clínica por consulta: campo de texto livre com data, dentista e procedimento realizado
- Emissão de receita e atestado em PDF (template padrão)
- Upload de imagens e radiografias por consulta

**Fora do MVP:** assinatura digital, templates avançados, laudos, encaminhamentos, campos SOAP, imutabilidade CFO.

---

### 4. 💰 Financeiro Básico
Controle do que entra e sai, sem complexidade contábil.

**Funcionalidades:**
- Lançamento de receitas por consulta (valor, forma de pagamento, status: Pago / Pendente)
- Formas de pagamento: dinheiro, PIX, cartão débito, cartão crédito, convênio
- Lançamento de despesas (categoria, valor, data, fornecedor)
- Categorias de despesa: Aluguel, Materiais, RH, Equipamentos, Outros
- Fluxo de caixa simples: entradas e saídas do período
- Relatório mensal de receita x despesa
- Controle de parcelas de tratamento

**Fora do MVP:** NFS-e, DRE completo, conciliação bancária, repasse automático a dentistas, régua de cobrança.

---

### 5. 📦 Estoque Mínimo
Apenas para não ficar sem material crítico.

**Funcionalidades:**
- Cadastro de produtos com quantidade em estoque e estoque mínimo
- Registrar entrada (compra) e saída (uso em procedimento)
- Alerta visual de itens abaixo do mínimo

**Fora do MVP:** controle de lote e validade, pedidos de compra, cotação com fornecedores, curva ABC.

---

### 6. 👥 Usuários e Acesso
Controle básico de quem acessa o quê.

**Perfis:**
- **Administrador** — acesso total
- **Dentista** — agenda própria, prontuário, sem acesso financeiro completo
- **Recepcionista** — agenda, cadastro de pacientes, financeiro básico

**Funcionalidades:**
- Cadastro de usuários com login e senha
- Permissões por perfil pré-definido
- Log básico de acessos

**Fora do MVP:** 2FA, permissões granulares por tela, auditoria detalhada.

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

```
MVP (Mês 1–3)
├── Pacientes
├── Agenda
├── Prontuário básico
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

## Estimativa de esforço

| Módulo | Complexidade | Prioridade |
|---|---|---|
| Cadastro de Pacientes | Baixa | 🔴 Crítico |
| Agenda | Média | 🔴 Crítico |
| Prontuário Básico | Média | 🔴 Crítico |
| Financeiro Básico | Média | 🔴 Crítico |
| Estoque Mínimo | Baixa | 🟡 Importante |
| Usuários e Acesso | Baixa | 🔴 Crítico |

---

> ✅ **Com esses 6 módulos a clínica já consegue:** agendar pacientes, registrar o que foi feito, cobrar pelos serviços, saber se está lucrando e não faltar material básico. Todo o resto é evolução.

---
*MVP v1.0 — Fevereiro 2025*