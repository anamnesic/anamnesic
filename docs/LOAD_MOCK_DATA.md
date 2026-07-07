# 📅 Como Carregar Dados Mock na Agenda

Se a aba "Agenda" está vazia, siga um dos métodos abaixo para carregar os dados de demonstração.

## ✅ Método 1: Botão de Interface (Recomendado)

1. Navegue para a aba **Agenda**
2. Se estiver vazia, você verá um botão **"Carregar Dados de Demonstração"** em laranja
3. Clique no botão
4. Confirme no diálogo que aparecer
5. A página recarregará com os dados mock carregados

## 💻 Método 2: Console do Navegador

1. Abra o navegador e vá para a aplicação
2. Abra o **DevTools** (F12 ou Cmd+Option+I no Mac)
3. Vá para a aba **Console**
4. Cole o seguinte comando:

```javascript
window.resetMockData()
```

5. Pressione Enter
6. A página recarregará automaticamente com os dados

## 🔄 Método 3: Limpar LocalStorage Manualmente

Se os dois métodos acima não funcionarem:

1. Abra o **DevTools** (F12)
2. Vá para a aba **Application** ou **Storage**
3. Clique em **LocalStorage** no painel esquerdo
4. Selecione o domínio da sua aplicação
5. Procure por chaves começadas com `ck_` (exemplo: `ck_appointments`)
6. Delete todas essas chaves
7. Recarregue a página (F5 ou Cmd+R)

## 📊 O que Será Carregado

Quando você carregar os dados de demonstração, a seguinte quantidade de registros será criada:

- ✅ **~150-200 agendamentos** em 75 dias (45 dias passados + hoje + 30 dias futuros)
- ✅ **10 pacientes** (9 ativos + 1 inativo)
- ✅ **Múltiplos procedimentos** (Avaliação, Limpeza, Restauração, Canal, etc)
- ✅ **Diferentes status** (Agendado, Confirmado, Realizado, Cancelado, Falta)

## 🎨 Visualizando os Dados

### Vista do Dia
Mostra um calendário com todos os horários (08:00-17:30) e as consultas agendadas:

- 🔵 **Agendado** (Azul)
- 🟢 **Confirmado** (Verde)
- ✅ **Realizado** (Verde escuro)
- ❌ **Cancelado** (Vermelho)
- ⚠️ **Falta** (Amarelo)

### Vista da Semana
Mostra 7 dias com até 3 consultas visíveis por dia. Ideal para planejamento semanal.

## 🔧 Troubleshooting

### Problema: Os dados ainda não aparecem após clicar no botão

**Solução:**
1. Abra o DevTools (F12)
2. Vá para a aba **Console**
3. Execute: `window.resetMockData()`
4. Se ainda não funcionar, verifique se há mensagens de erro no console

### Problema: Os dados desaparecem ao recarregar

Isso pode acontecer se o Firebase não está configurado e o localStorage está tendo problemas. Tente:
1. Limpar o cache do navegador
2. Usar uma aba anônima/privada
3. Tentar em outro navegador

### Problema: Vejo um erro no console

Se você ver mensagens de erro Firebase, isso é normal! O sistema usa localStorage como fallback.

## 📝 Estrutura dos Dados

Cada agendamento contém:

```javascript
{
  id: "apt0",
  patientId: "p1",
  patientName: "Maria Silva Santos",
  doctor: "Dr. Admin",
  procedure: "Limpeza",
  date: "2026-06-18",
  time: "08:00",
  duration: 30,
  notes: "Observações opcionais",
  status: "confirmed"
}
```

Os dados são armazenados em LocalStorage com as chaves:
- `ck_appointments` - Agendamentos
- `ck_patients` - Pacientes
- `ck_financial` - Registros financeiros
- `ck_scanned_documents` - Documentos digitalizados
- `ck_inventory` - Inventário

## 🚀 Começando

Após carregar os dados, você pode:

1. **Navegar entre dias** usando os botões ◀ ▶
2. **Ver a semana** clicando em "Semana"
3. **Criar nova consulta** clicando em "+ Nova Consulta"
4. **Editar consulta** clicando em qualquer agendamento
5. **Mudar status** clicando nos botões de status

Aproveite! 🎉

