# 📋 Guia de Modals (Formulários Pop-up)

Este guia explica como usar e personalizar os Modals (formulários pop-up interativos) no Discord.

## 🎯 O que são Modals?

Modals são formulários pop-up que aparecem no Discord quando você usa certos comandos. Eles permitem coletar informações do usuário de forma organizada e intuitiva.

**Vantagens:**
- ✅ Interface visual profissional
- ✅ Validação de dados
- ✅ Múltiplos campos em um único formulário
- ✅ Campos obrigatórios e opcionais
- ✅ Melhor experiência do usuário

## 🚀 Como Usar o Comando `/formulario`

### 1. Abrir o formulário

No Discord, digite:
```
/formulario
```

### 2. Preencher os campos

Um pop-up aparecerá com os seguintes campos:

- **Nome completo** (obrigatório) - Digite seu nome
- **Data (DD/MM/AAAA)** (obrigatório) - Ex: 25/12/2025
- **Email** (opcional) - Seu endereço de email
- **Observações** (opcional) - Informações adicionais

### 3. Enviar

Clique em **"Enviar"** e os dados serão processados!

### 4. Confirmação

O bot mostrará um embed com os dados cadastrados e um log será gerado no console.

## 📝 Tipos de Campos Disponíveis

### TextInputStyle.Short (Linha única)
- Ideal para: Nome, email, data, números
- Comprimento limitado
- Uma linha de texto

```javascript
const nomeInput = new TextInputBuilder()
  .setCustomId('nomeUsuario')
  .setLabel('Nome completo')
  .setStyle(TextInputStyle.Short)
  .setPlaceholder('Digite seu nome completo')
  .setRequired(true)
  .setMaxLength(100);
```

### TextInputStyle.Paragraph (Múltiplas linhas)
- Ideal para: Descrições, comentários, observações
- Mais espaço para escrever
- Várias linhas de texto

```javascript
const observacoesInput = new TextInputBuilder()
  .setCustomId('observacoes')
  .setLabel('Observações')
  .setStyle(TextInputStyle.Paragraph)
  .setPlaceholder('Informações adicionais (opcional)')
  .setRequired(false)
  .setMaxLength(500);
```

## 🛠️ Personalizando o Modal

### Adicionar Novos Campos

1. **Criar o campo:**

```javascript
const telefoneInput = new TextInputBuilder()
  .setCustomId('telefone')
  .setLabel('Telefone')
  .setStyle(TextInputStyle.Short)
  .setPlaceholder('(00) 00000-0000')
  .setRequired(false)
  .setMaxLength(15);
```

2. **Criar uma ActionRow:**

```javascript
const quintaLinha = new ActionRowBuilder().addComponents(telefoneInput);
```

3. **Adicionar ao modal:**

```javascript
modal.addComponents(primeiraLinha, segundaLinha, terceiraLinha, quartaLinha, quintaLinha);
```

4. **Capturar o valor no handler:**

```javascript
const telefone = interaction.fields.getTextInputValue('telefone') || 'Não informado';
```

### Limites do Discord

- **Máximo de 5 campos** por modal
- Cada campo tem limite de caracteres (configurable)
- CustomId deve ser único para cada campo

## ✅ Validação de Dados

### Validar Data (DD/MM/AAAA)

```javascript
const dataRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const dataValida = dataRegex.test(data);

if (!dataValida) {
  await interaction.reply({ 
    content: '❌ Data inválida! Use o formato DD/MM/AAAA', 
    ephemeral: true 
  });
  return;
}
```

### Validar Email

```javascript
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emailValido = emailRegex.test(email);

if (email && !emailValido) {
  await interaction.reply({ 
    content: '❌ Email inválido!', 
    ephemeral: true 
  });
  return;
}
```

### Validar Telefone (Brasileiro)

```javascript
const telefoneRegex = /^\(\d{2}\)\s?\d{4,5}-?\d{4}$/;
const telefoneValido = telefoneRegex.test(telefone);
```

## 💾 Salvando Dados

### No Console (atual)

```javascript
console.log('📋 Novo cadastro:');
console.log(`  Nome: ${nome}`);
console.log(`  Data: ${data}`);
```

### Em Arquivo JSON

```javascript
const fs = require('fs');

const cadastro = {
  nome,
  data,
  email,
  observacoes,
  usuario: interaction.user.tag,
  timestamp: new Date().toISOString()
};

// Ler cadastros existentes
let cadastros = [];
if (fs.existsSync('cadastros.json')) {
  cadastros = JSON.parse(fs.readFileSync('cadastros.json', 'utf8'));
}

// Adicionar novo
cadastros.push(cadastro);

// Salvar
fs.writeFileSync('cadastros.json', JSON.stringify(cadastros, null, 2));
```

### Em Banco de Dados

```javascript
// Exemplo com MongoDB (pseudocódigo)
await database.collection('cadastros').insertOne({
  nome,
  data,
  email,
  observacoes,
  discordUserId: interaction.user.id,
  createdAt: new Date()
});
```

## 🎨 Customizações Avançadas

### Modal com Seleção de Cargo

Para criar um modal que aparece após o usuário clicar em um botão:

```javascript
// Criar botão
const button = new ButtonBuilder()
  .setCustomId('abrirFormulario')
  .setLabel('Cadastrar')
  .setStyle(ButtonStyle.Primary);

// Handler do botão
if (interaction.isButton() && interaction.customId === 'abrirFormulario') {
  // Mostrar o modal
  await interaction.showModal(modal);
}
```

### Campos Pré-preenchidos

```javascript
const nomeInput = new TextInputBuilder()
  .setCustomId('nomeUsuario')
  .setLabel('Nome completo')
  .setStyle(TextInputStyle.Short)
  .setValue(interaction.member.displayName) // Pré-preenche com o apelido
  .setRequired(true);
```

### Respostas Ephemeral (Privadas)

```javascript
// Apenas o usuário que enviou vê a resposta
await interaction.reply({ 
  embeds: [cadastroEmbed], 
  ephemeral: true 
});
```

## 📊 Casos de Uso

### 1. Sistema de Tickets/Suporte

```javascript
- Assunto
- Descrição do problema
- Categoria
- Prioridade
```

### 2. Formulário de Inscrição

```javascript
- Nome
- Email
- Data de nascimento
- Motivo para participar
```

### 3. Registro de Eventos

```javascript
- Nome do evento
- Data e hora
- Local
- Descrição
```

### 4. Feedback/Sugestões

```javascript
- Título
- Descrição detalhada
- Categoria
- Sugestão de melhoria
```

## 🐛 Problemas Comuns

### Modal não abre

**Soluções:**
1. Certifique-se de usar slash command (não funciona com comandos de prefixo)
2. Verifique se registrou o comando com `npm run deploy`

### Erro "Interaction failed"

**Soluções:**
1. Responda à interação em até 3 segundos
2. Use `showModal()` imediatamente após o comando

### Campos não aparecem

**Soluções:**
1. Verifique se adicionou os componentes ao ActionRow
2. Máximo de 5 campos por modal

### Valores não são capturados

**Soluções:**
1. Verifique se o `customId` no `getTextInputValue()` é o mesmo do campo
2. Use o handler `isModalSubmit()` correto

## 📚 Recursos

- [Discord.js Modal Guide](https://discordjs.guide/interactions/modals.html)
- [Modal Builder Documentation](https://discord.js.org/docs/packages/builders/main/ModalBuilder:Class)
- [TextInput Documentation](https://discord.js.org/docs/packages/builders/main/TextInputBuilder:Class)

## 💡 Dicas

1. **Sempre valide os dados** enviados pelo usuário
2. **Use placeholder** para mostrar exemplos de formato
3. **Defina limites** (minLength, maxLength) apropriados
4. **Trate erros** adequadamente
5. **Teste todos os cenários** (campos vazios, valores inválidos, etc.)
6. **Dê feedback claro** ao usuário sobre o resultado

---

**Nota:** Modals só funcionam com **Slash Commands**. Comandos de prefixo (`!comando`) não podem abrir modals.
