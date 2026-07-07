# Mock Data Documentation

## Overview

O arquivo `scripts/seed.mjs` popula o Firestore com dados de demonstração realistas para todas as coleções da aplicação AUDIOMED Clinical.

## Executar o Seed

```bash
# Com credenciais (passa email e senha como argumentos)
node scripts/seed.mjs seu_email@gmail.com sua_senha

# Interativo (solicita email e senha)
node scripts/seed.mjs
```

## Dados Gerados

### 👥 Pacientes (10)
- **9 pacientes ativos** com histórico clínico completo
- 1 paciente inativo (transferência)
- Informações completas: CPF, data de nascimento, telefone, email, alergias, notas clínicas
- Mix realista: pacientes com diferentes tipos de tratamento

**Destaques:**
- Maria Silva Santos - Paciente regular desde 2020
- João Pedro Oliveira - Tratamento ortodôntico em andamento
- Ana Clara Ferreira - Implante realizado (Jan/2024)
- Fernando Souza Costa - Prótese parcial superior
- Roberto Almeida Junior - Hipertenso (requer monitoramento especial)

### 📅 Consultas (34)
- **7 consultas hoje** (distribuídas ao longo do dia)
  - 2 confirmadas
  - 5 agendadas (scheduled)
- **20 consultas passadas** (realizadas nos últimos 45 dias)
  - 18 completadas
  - 1 cancelada
- **7 consultas futuras** (próximos 14 dias)

**Distribuição por tipo:**
- Avaliação / Radiografia
- Limpeza (Profilaxia)
- Restauração
- Ortodontia (acompanhamento mensal)
- Tratamento de canal
- Prótese
- Implante + Acompanhamento
- Clareamento

**Status:**
- `confirmed` - Confirmadas pelo paciente
- `scheduled` - Agendadas, aguardando confirmação
- `completed` - Realizadas
- `cancelled` - Canceladas

---

### 💰 Financeiro (46 registros)

#### Receitas (26)
**Período:** Últimos 45 dias até hoje

- **Receitas pagas (22):** R$ 13.920
  - Avaliações (R$ 150 cada)
  - Limpeza (R$ 250 cada)
  - Restaurações (R$ 350 cada)
  - Ortodontia mensal (R$ 450 cada)
  - Clareamento (R$ 800)
  - Implante (R$ 3.500)
  - Prótese (R$ 2.200-2.500)
  - Canal (R$ 1.200)

- **Receitas pendentes (4):** R$ 1.550
  - Restaurações
  - Ortodontia mensal
  - Ajustes protéticos

**Métodos de pagamento:**
- PIX
- Cartão de Crédito
- Cartão de Débito
- Dinheiro
- Convênio

#### Despesas (20)
**Período:** Últimos 50 dias até hoje

**Despesas pagas (19):**
- Aluguel (R$ 4.500) - Fevereiro
- Salários (R$ 5.000) - Recepcionista + Auxiliar
- Materiais (R$ 1.455) - Resina, luvas, anestésico, brocas, sutura, ácido
- Manutenção (R$ 700) - Autoclave, fotopolimerizador
- Utilidades (R$ 850) - Energia, água/esgoto, internet
- Marketing (R$ 550) - Google Ads, Instagram
- Diversos (R$ 380) - Limpeza, café

**Despesas pendentes (1):**
- Aluguel (R$ 4.500) - Março

**Categorias:**
- Aluguel
- Salários
- Materiais
- Manutenção
- Utilidades
- Marketing
- Outros

---

### 📦 Estoque (15 itens)

**Materiais dentários:**
- Resina Composta Z350 3M (12 un) - minStock: 5
- Luvas de Procedimento (8 cx) - ⚠️ **ABAIXO DO MÍNIMO** (minStock: 10)
- Broca Diamantada (20 un) - minStock: 10
- Fio de Sutura 4-0 (3 un) - ⚠️ **ABAIXO DO MÍNIMO** (minStock: 5)
- Ionômero de Vidro (6 un) - minStock: 3
- Ácido Fosfórico 37% (18 un) - minStock: 8
- Cimento Provisório (2 un) - ⚠️ **ABAIXO DO MÍNIMO** (minStock: 3)

**Consumíveis:**
- Sugador Descartável (15 pct) - minStock: 5
- Algodão Hidrófilo (4 un) - minStock: 3
- Gaze Estéril (25 pct) - minStock: 10
- Máscara Descartável (1 cx) - ⚠️ **ABAIXO DO MÍNIMO** (minStock: 5)

**Medicamentos:**
- Anestésico Mepivacaína 2% (35 un) - minStock: 20
- Eucaliptol (7 ml) - minStock: 3
- Hidróxido de Cálcio PA (4 un) - minStock: 2

**Equipamentos:**
- Fotopolimerizador LED (2 un) - minStock: 1

---

### 🦷 Odontogramas (6)

Registros detalhados do mapa dentário de 6 pacientes com diferentes condições:

- **Restaurações:** Em resina composta, adequadas
- **Implantes:** Identificados com localização específica
- **Coroas:** Próteses fixas dentárias
- **Cavidades:** Lesões cariosas ativas
- **Dentes faltantes:** Sem raiz (extrações)
- **Tratamentos endodônticos:** Canais realizados

---

### 📋 Evoluções Clínicas (9)

Histórico detalhado de procedimentos com:
- Data e profissional responsável
- Descrição técnica do procedimento
- Medicações prescritas
- Orientações ao paciente
- Observações clínicas

**Exemplos:**
- Colagem de braquetes ortodônticos (NiTi 0.014)
- Cirurgia de implante (Straumann 4.1x10, 35Ncm)
- Restauração em resina composta com isolamento absoluto
- Tratamento endodôntico com medicação intracanal
- Clareamento em consultório com géis

---

### 🔍 Documentos Digitalizados (50)

**Período:** Últimos 30 dias

**Status:**
- ~45 analisados
- ~5 pendentes de análise

**Por tipo de consulta:**
- Avaliação
- Limpeza
- Restauração
- Canal
- Clareamento
- Prótese
- Ortodontia
- Implante

**Análise automática (IA):**
- Confiança: 65-98% (variável por tipo)
- Dente identificado (quando aplicável)
- Diagnóstico automático
- Observações técnicas

**Formatos:**
- PDF (~50%)
- JPEG (~40%)
- PNG (~10%)

**Padrão de nomeação:**
```
DOC_{TIPO}_{PACIENTE}_{DATA}.{EXT}
```

---

## Estrutura de Data

### Padrão de Datas

```javascript
today = new Date().toISOString().split('T')[0]  // "2026-06-17"
daysAgo(n)      // Retorna data de N dias atrás
daysFromNow(n)  // Retorna data de N dias no futuro
```

### Exemplo Timeline

- **45 dias atrás:** Primeira consulta / Implante
- **30 dias atrás:** Acompanhamentos diversos
- **Hoje:** 7 consultas + transações do dia
- **Próximos 14 dias:** Agendamentos futuros

---

## Dados Realistas

✅ **Características:**

- Nomes e CPFs fictícios mas realistas (brasileiros)
- Valores monetários apropriados para serviços odontológicos
- Distribuição de procedimentos por especialidade
- Mix de status de pagamento (paid/pending)
- Itens de estoque com níveis críticos realistas
- Procedimentos clinicamente acurados
- Medicações e técnicas adequadas ao contexto
- Histórico completo com relações entre tabelas

---

## Pontos de Integração

### Dashboard
- Exibe 6 consultas de hoje com status
- Receita mensal agregada (R$ ~13.920)
- Pacientes ativos (9)
- Resumo rápido de finanças

### Agenda
- Navegável com filtros por status
- Exibe detalhes: horário, duração, paciente, procedimento
- Status com cores (confirmado/agendado/realizado)

### Financeiro
- Receitas/despesas listadas cronologicamente
- Filtros por tipo, status, categoria
- Totalizações por período

### Estoque
- Alertas de itens abaixo do mínimo
- Últimas entradas rastreadas
- Categorias bem definidas

### Digitalização
- 50+ documentos com análises
- Confiança de IA variável
- Documentos organizados por paciente e data
- Status de processamento realista

---

## Troubleshooting

### Erro: "Usuário não encontrado"
O seed cria a conta se não existir. Verifique firebaserc e variáveis .env.

### Erro: "Permissão negada"
Certifique-se de estar autenticado e que firestore.rules permite escrita.

### Dados não aparecem
- Verifique autenticação
- Confirme que firebaserc aponta para o projeto correto
- Aguarde ~2s após criação (tempo de regras de segurança)

---

## Notas para Desenvolvimento

- Todos os IDs são gerados automaticamente pelo Firestore
- Timestamps (createdAt, updatedAt) são serverTimestamp()
- Dados podem ser modificados para teste de UI
- Executar seed múltiplas vezes limpa e recarrega todos os dados
- Relacionamentos entre tabelas mantêm referências consistentes

