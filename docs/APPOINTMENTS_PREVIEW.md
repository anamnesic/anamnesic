# Preview da Aba "Agenda" 📅

## Descrição dos Dados Mock Gerados

A aba "Agenda" foi preenchida com dados mock realistas para uma clínica odontológica. Os dados são gerados automaticamente na inicialização do app através da função `buildAppointments()` em `src/utils/mockData.js`.

---

## 📊 Estatísticas dos Dados Gerados

### Volume de Dados
- **Total de Agendamentos**: ~150-200 consultas
- **Período Coberto**: -45 dias até +30 dias (referência de hoje)
- **Pacientes Envolvidos**: 10 pacientes ativos
- **Dentistas**: Dr. Admin, Dra. Ana Silva
- **Horários de Funcionamento**: 08:00 às 17:30 (intervalo de 30 min)

### Distribuição Temporal

#### ✅ Consultas Passadas (-45 a 0 dias)
- **Status**: Completadas, Canceladas, Faltas
- **Frequência**: 2-5 consultas por dia útil
- **Proporção de Status**:
  - 85% Completadas ✓
  - 10% Canceladas ✗
  - 5% Faltas (no_show) ⚠️

#### 📌 Consultas de Hoje (dia 0)
- **Status**: Confirmadas ou Agendadas
- **Volume**: 7-9 consultas distribuídas ao longo do dia
- **Horários**: Prioritariamente manhã (08:00-12:00) e tarde (13:00-17:30)

#### 🗓️ Consultas Futuras (+1 a +30 dias)
- **Status**: Todas Agendadas (Scheduled)
- **Frequência**: 2-5 consultas por dia útil
- **Padrão**: Distribuídas ao longo do dia

---

## 🏥 Procedimentos Disponíveis

Os dados incluem os seguintes tipos de procedimentos:

| Procedimento | Duração Típica | Frequência |
|---|---|---|
| Avaliação | 30-45 min | Comum |
| Limpeza | 30-60 min | Muito Comum |
| Restauração | 45-90 min | Comum |
| Canal | 60-90 min | Moderado |
| Clareamento | 60-120 min | Moderado |
| Prótese | 60-90 min | Moderado |
| Ortodontia | 30-45 min | Comum |
| Implante | 90-120 min | Raro |
| Radiografia | 15-30 min | Comum |
| Ajuste | 15-30 min | Raro |

---

## 👥 Pacientes Mock

A agenda utiliza os 10 pacientes registrados no sistema:

1. **Maria Silva Santos** - CPF: 123.456.789-00 (Alérgica a Penicilina)
2. **João Pedro Oliveira** - CPF: 234.567.890-11 (Em tratamento ortodôntico)
3. **Ana Clara Ferreira** - CPF: 345.678.901-22 (Alérgica a Látex)
4. **Carlos Eduardo Lima** - CPF: 456.789.012-33
5. **Beatriz Rodrigues** - CPF: 567.890.123-44 (Alérgica a Ibuprofeno)
6. **Fernando Souza Costa** - CPF: 678.901.234-55 (Prótese parcial)
7. **Luciana Martins Pereira** - CPF: 789.012.345-66
8. **Roberto Almeida Junior** - CPF: 890.123.456-77 (Hipertenso)
9. **Camila Santos Borges** - CPF: 901.234.567-88
10. **Ricardo Teixeira Nunes** - CPF: 012.345.678-99 (Transferido - Inativo)

---

## 🎨 Visualização da Interface

### Vista do Dia
A vista do dia mostra um calendário de horas (08:00-17:30) com as consultas agendadas para o dia atual:

```
Agenda
┌─ Gerenciamento de consultas                                    [+ Nova Consulta]
│
├─ Seg, 18 de Junho de 2026
│  ├─ 08:00 → Maria Silva Santos (Limpeza • Dr. Admin • 30min) [Status]
│  ├─ 08:30 → João Pedro Oliveira (Ortodontia • Dra. Ana • 45min) [Status]
│  ├─ 09:00 → Ana Clara Ferreira (Restauração • Dr. Admin • 60min) [Status]
│  ├─ 09:30 → Carlos Eduardo Lima (Canal • Dra. Ana • 90min) [Status]
│  ├─ 10:00 → Beatriz Rodrigues (Clareamento • Dr. Admin • 120min) [Status]
│  ├─ 11:00 → Fernando Souza Costa (Prótese • Dra. Ana • 60min) [Status]
│  ├─ 13:00 → Luciana Martins Pereira (Avaliação • Dr. Admin • 30min) [Status]
│  ├─ 14:00 → Roberto Almeida Junior (Radiografia • Dra. Ana • 30min) [Status]
│  └─ 15:30 → Camila Santos Borges (Limpeza • Dr. Admin • 45min) [Status]
│
```

Cores por Status:
- 🔵 **Agendado** (Azul) - Consulta marcada, aguardando confirmação
- 🟢 **Confirmado** (Verde) - Paciente confirmou presença
- ✅ **Realizado** (Verde escuro) - Consulta finalizada
- ❌ **Cancelado** (Vermelho) - Consulta cancelada
- ⚠️ **Falta** (Amarelo) - Paciente não compareceu

### Vista da Semana
Mostra uma visão compacta de 7 dias com um máximo de 3 consultas visíveis por dia:

```
Seg 17    Ter 18    Qua 19    Qui 20    Sex 21    Sáb 22    Dom 23
----      ----      ----      ----      ----      ----      ----
08:00     08:30     09:00     10:00     13:00     -         -
Maria S   João P    Ana C     Carlos    Beat R
09:30     10:00     11:00     14:00     15:00
+1 mais   +2 mais   -         -         +1 mais
```

---

## 📝 Modal de Nova/Editar Consulta

Ao clicar em "+ Nova Consulta" ou em uma consulta existente, abre um modal com os campos:

```
┌─────────────────────────────────────┐
│ Nova Consulta                     [✕]│
├─────────────────────────────────────┤
│                                      │
│ Paciente *                           │
│ [Selecione um paciente ▼]           │
│                                      │
│ Dentista *                           │
│ [Selecione um dentista ▼]           │
│                                      │
│ Procedimento *                       │
│ [Selecione ▼]                       │
│                                      │
│ Data *          │ Horário * │ Duração
│ [2026-06-18]    │ [09:00]   │ [30 ▼]
│                                      │
│ Observações                          │
│ ┌──────────────────────────────────┐ │
│ │                                  │ │
│ │                                  │ │
│ └──────────────────────────────────┘ │
│                                      │
│            [Cancelar]  [Agendar]     │
└─────────────────────────────────────┘
```

---

## 🔄 Funcionalidades Disponíveis

### Navegação
- ⬅️ **Dia Anterior** / **Próximo Dia** - Navegar entre dias
- **Vista Dia** / **Vista Semana** - Alternar entre visualizações

### Ações nas Consultas
- 🖱️ **Clicar em uma consulta** - Abre o modal para editar
- 🆕 **+ Nova Consulta** - Cria nova consulta
- 📊 **Botões de Status** - Mudam o status da consulta instantaneamente

### Campos Editáveis
- Paciente (obrigatório)
- Dentista (obrigatório)
- Procedimento (obrigatório)
- Data (obrigatório)
- Horário (obrigatório)
- Duração: 15, 30, 45, 60, 90, 120 minutos
- Observações (opcional)

---

## 🔍 Exemplo de Consulta Completa

```json
{
  "id": "apt42",
  "patientId": "p1",
  "patientName": "Maria Silva Santos",
  "doctor": "Dr. Admin",
  "procedure": "Limpeza",
  "date": "2026-06-18",
  "time": "08:00",
  "duration": 30,
  "notes": "Paciente relatou sensibilidade",
  "status": "confirmed"
}
```

---

## 💡 Como os Dados São Gerados

Os dados são criados através da função `buildAppointments()` em `mockData.js`:

1. **Passado (-45 dias)**: Distribuição realista com diferentes status
2. **Hoje**: Volume alto com status confirmados/agendados
3. **Futuro (+30 dias)**: Agendamentos programados

Cada consulta tem:
- ✅ Paciente selecionado aleatoriamente
- ✅ Procedimento diversificado
- ✅ Horários sem conflitos
- ✅ Duração apropriada ao procedimento
- ✅ Status coerente com a data

---

## 🚀 Para Visualizar

1. Inicie o app com `npm run dev` ou `yarn dev`
2. Clique na aba **Agenda** no menu lateral
3. Navegue entre os dias/semanas para ver os dados mock
4. Clique em qualquer consulta para editar ou ver detalhes
5. Crie novas consultas usando o botão "+ Nova Consulta"

Os dados são persistidos em **LocalStorage** com a chave `ck_appointments`.

---

## 📌 Notas Importantes

- Os dados mock são **gerados dinamicamente** a cada vez que o app é inicializado
- As datas são **relativas ao dia atual** (hoje = dia 0)
- Os pacientes inativos **não aparecem** nas opções de agendamento
- O sistema suporta **múltiplos dentistas**
- Os status são **independentes** e podem ser alterados sem recarregar
- As durações variam de **15 a 120 minutos** conforme o procedimento

