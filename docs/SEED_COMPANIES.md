# Carregamento de Empresas - Guia de Uso

## Visão Geral

O sistema possui um recurso para carregar automaticamente 265 empresas no banco de dados Firestore. Essas empresas foram compiladas e estão prontas para uso imediato.

## Como Usar

### 1. Via Interface do Aplicativo (Recomendado)

1. **Acesse o aplicativo** e faça login com suas credenciais
2. **Navegue para a seção "Empresas"** usando o menu lateral
3. **Clique no botão "Carregar 265 Empresas"** na barra superior
4. **Aguarde** a conclusão do carregamento (pode levar alguns minutos)
5. **Confirme** quando a mensagem "Empresas carregadas com sucesso!" aparecer

### 2. Requisitos

- ✅ Estar autenticado no aplicativo (login obrigatório)
- ✅ Acesso à internet
- ✅ Firestore Rules atualizado (já configurado)
- ✅ Espaço em disco suficiente no Firestore

## Dados Carregados

### Campos por Empresa

Cada empresa será carregada com os seguintes campos:

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `razaoSocial` | String | Nome completo da empresa (obrigatório) |
| `cnpj` | String | CNPJ da empresa (se disponível) |
| `endereco` | String | Endereço (vazio por padrão) |
| `email` | String | E-mail (vazio por padrão) |
| `telefone` | String | Telefone (vazio por padrão) |
| `createdAt` | Timestamp | Data de criação automática |

### Quantidade Total

- **265 empresas** prontas para serem carregadas
- **Primeiras empresas da lista**: 
  - 3M HEALTH CARE
  - 4ª DIMENSÃO TELEINFORMÁTICA LTDA
  - A C DOS SANTOS PEREIRA ME
  - ... (e 262 outras)

## Proteção Contra Duplicação

O sistema inclui proteção automática para evitar duplicação:

- Antes de carregar, o sistema verifica se as empresas já existem
- Se encontrar empresas existentes, cancela o carregamento
- Mensagem: "Companies already seeded"

## Próximas Ações

Após carregar as empresas, você pode:

1. **Editar dados**: Clique em uma empresa para editar seus dados (endereço, e-mail, telefone, etc.)
2. **Buscar empresas**: Use a barra de busca para localizar por razão social ou CNPJ
3. **Criar nova empresa**: Clique em "Nova Empresa" para adicionar manualmente
4. **Associar funcionários**: Use a seção de Funcionários para associar empregados

## Troubleshooting

### Erro: "Permission Denied"

**Causa**: Você não está autenticado ou não tem permissões

**Solução**:
1. Faça logout e login novamente
2. Verifique se você tem permissão de escrita em "Empresas"
3. Contate o administrador se o problema persistir

### Erro: "Enterprises already seeded"

**Causa**: As empresas já foram carregadas anteriormente

**Solução**:
- Não é um erro, apenas uma proteção
- Se precisar recarregar, delete as empresas existentes primeiro

### Nenhuma empresa aparece após carregar

**Causa**: Possível atraso na sincronização do Firestore

**Solução**:
1. Aguarde 30 segundos
2. Recarregue a página (F5)
3. Verifique sua conexão com a internet

## Arquivo de Dados

Os dados das empresas estão localizados em:

```
src/utils/seedCompanies.js
data/companies-full.json
```

Para adicionar mais empresas no futuro:

1. Edite `src/utils/seedCompanies.js`
2. Adicione novos objetos na array `companiesData`
3. Siga o padrão:
   ```javascript
   { razaoSocial: 'Nome da Empresa', cnpj: 'XX.XXX.XXX/XXXX-XX' }
   ```

## Relacionamento com Outros Módulos

### Formulário (ASO)

Ao preencher um novo formulário:
- Selecione uma empresa existente do dropdown "Razão Social"
- Os dados da empresa serão associados ao formulário

### Funcionários

Na seção de Funcionários:
- Cada funcionário é associado a uma empresa
- Selecione a empresa ao cadastrar um novo funcionário

## FAQ

**P: Posso editar as empresas carregadas?**
R: Sim, clique na empresa para editar qualquer campo.

**P: Posso deletar empresas?**
R: Sim, mas apenas usuários com permissão de admin podem deletar.

**P: Posso carregar empresas adicionais?**
R: Sim, clique em "Nova Empresa" e preencha os dados manualmente.

**P: O carregamento é permanente?**
R: Sim, os dados são salvos no Firestore e persistem.

**P: Quantas empresas há no sistema?**
R: 265 empresas estão disponíveis para carregamento automático.
