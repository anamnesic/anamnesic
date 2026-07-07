# Como Configurar Mock Data

## ⚡ Quick Start

### 1. Executar o Seed

```bash
# No diretório raiz do projeto
node scripts/seed.mjs seu_email@gmail.com sua_senha
```

Ou de forma interativa:
```bash
node scripts/seed.mjs
# Digite email quando solicitado
# Digite senha quando solicitado
```

### 2. Verificar os Dados

Após executar, você verá:
```
✅ patients: 10 docs criados
✅ appointments: 34 docs criados
✅ financial: 46 docs criados
✅ inventory: 15 docs criados
✅ odontograms: 6 docs criados
✅ evolutions: 9 docs criados
✅ scanned_documents: 50 docs criados

🎉 Seed completo! Dados de demonstração no Firestore.

  • 10 pacientes (9 ativos)
  • 34 consultas (7 hoje, distribuídas nos próximos 14 dias)
  • 46 registros financeiros (receitas + despesas)
  • 15 itens de estoque
  • 6 odontogramas
  • 9 evoluções clínicas
  • 50 documentos digitalizados (últimos 30 dias)
```

---

## 📊 Dashboard - O que você verá

### Seção Principal (Visão Geral da Clínica)

**Stats Cards:**
- 👥 **Pacientes Ativos:** 9
- 📅 **Consultas Hoje:** 7
- 💰 **Receita (Mês):** ~R$ 13.920

### Agenda de Hoje

7 consultas distribuídas ao longo do dia:
- 08:00 - Restauração (Maria Silva - Confirmado)
- 09:00 - Ortodontia (João Oliveira - Confirmado)
- 10:00 - Avaliação (Carlos Lima - Agendado)
- 11:00 - Prótese (Fernando Costa - Agendado)
- 14:00 - Limpeza (Camila Borges - Confirmado)
- 15:00 - Canal (Luciana Martins - Agendado)
- 16:30 - Restauração (Beatriz Rodrigues - Agendado)

### Resumo Rápido

- Consultas Confirmadas: 3/7
- Consultas Pendentes: 4/7
- Receitas Pendentes: 4

---

## 🗓️ Agenda - Filtros Disponíveis

### Consultas por Status

**Hoje:**
- ✅ **Confirmadas:** 3 (azul/verde)
- 📝 **Agendadas:** 4 (amarelo/azul)
- ✔️ **Realizadas:** 20 (verde claro)
- ❌ **Canceladas:** 1 (vermelho)

**Próximos 14 dias:** 7 agendamentos

**Últimos 45 dias:** 20 finalizadas

### Filtros Úteis

```
Por Status: scheduled, confirmed, completed, cancelled
Por Profissional: Dr. Admin, Dra. Ana Silva
Por Procedimento: Limpeza, Restauração, Ortodontia, Canal, etc.
Por Data: Range customizável
```

---

## 💳 Financeiro - Estatísticas

### Receitas

**Últimos 30 dias:**
- Total Pago: R$ 9.080
- Total Pendente: R$ 1.550
- Taxa de Recebimento: 85%

**Métodos:**
- PIX (40%)
- Cartão de Crédito (30%)
- Convênio (20%)
- Dinheiro (10%)

### Despesas

**Últimos 30 dias:**
- Total: R$ 10.730
- Maior: Aluguel (R$ 4.500)
- Pessoal: R$ 5.000
- Materiais: R$ 1.230

---

## 📦 Estoque - Alertas

### ⚠️ Itens Abaixo do Mínimo

- Luvas Descartáveis: 8 / 10 (minStock)
- Fio de Sutura 4-0: 3 / 5 (minStock)
- Cimento Provisório: 2 / 3 (minStock)
- Máscara Descartável: 1 / 5 (minStock)

**Ações recomendadas:**
- Fazer novos pedidos imediatamente
- Configurar alertas automáticos

---

## 🔍 Digitalização - Análise de Documentos

### Estatísticas

**Total:** 50 documentos nos últimos 30 dias

**Status:**
- ✅ Analisados: 45 (90%)
- ⏳ Pendentes: 5 (10%)

**Confiança Média:** 82%

### Por Tipo de Consulta

- Avaliação: ~8 docs
- Restauração: ~7 docs
- Limpeza: ~6 docs
- Implante: ~6 docs
- Prótese: ~6 docs
- Canal: ~6 docs
- Clareamento: ~5 docs
- Ortodontia: ~4 docs

### Documentos Recentes

Últimos 10 docs com:
- Nome do arquivo
- Data
- Paciente
- Tipo de consulta
- Confiança da análise
- Status

---

## 🔧 Customização

### Modificar Dados do Seed

Edite `scripts/seed.mjs`:

```javascript
const patientsData = [
  { name: 'SEU_NOME', cpf: '...', birthDate: '...', ... },
  // ...
];

const incomes = [
  { pi: 0, desc: 'NOVO_SERVIÇO', amount: 500, ... },
  // ...
];
```

Depois execute novamente:
```bash
node scripts/seed.mjs seu_email@gmail.com sua_senha
```

### Limpar Dados

O seed limpa automaticamente antes de recriar. Se quiser limpar manualmente:

1. Vá ao Firebase Console
2. Firestore Database
3. Selecione cada collection
4. Delete documents

---

## 🐛 Troubleshooting

### Erro: "auth/user-not-found"

**Solução:** Crie a conta manualmente no Firebase Console ou deixe o script criar automaticamente.

### Erro: "Permissão negada"

**Verifique:**
- Firestore rules permitem write para usuário autenticado
- `.env` contém credenciais corretas
- `.firebaserc` aponta para projeto correto

### Dados não aparecem na UI

**Verificar:**
1. Reload da página
2. Verificar aba Network no DevTools
3. Checar console.log (F12)
4. Validar autenticação no useAuth()

### Timestamp inválido

**Causa:** Servidor firestore não sincronizado
**Solução:** Use `serverTimestamp()` em vez de `new Date()`

---

## 📝 Dados de Login

Para testar, use:

```
Email: seu_email@gmail.com
Senha: sua_senha
```

*Recomendado: Use uma conta de teste no Firebase Console*

---

## 📚 Referências

- [Documentação completa de mock data](./MOCK_DATA.md)
- [Firebase Console](https://console.firebase.google.com)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)

