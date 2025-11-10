# 🎯 Guia de Slash Commands

Este guia explica como configurar e usar slash commands no seu bot Discord.

## 📋 O que são Slash Commands?

Slash commands são comandos nativos do Discord que aparecem automaticamente quando você digita `/` em um canal. Eles oferecem:

- ✅ Interface visual bonita com autocomplete
- ✅ Validação automática de parâmetros
- ✅ Melhor experiência do usuário
- ✅ Aparecem na lista de comandos do servidor

## 🚀 Configuração Rápida

### 1. Adicionar CLIENT_ID no .env

O `CLIENT_ID` é o Application ID do seu bot. Para encontrá-lo:

1. Acesse [Discord Developer Portal](https://discord.com/developers/applications)
2. Clique na sua aplicação (bot)
3. Na página principal, copie o **Application ID** (canto superior esquerdo)
4. Adicione no arquivo `.env`:

```env
CLIENT_ID=seu_application_id_aqui
```

### 2. Adicionar GUILD_ID no .env (opcional, mas recomendado)

Para testes, é melhor registrar os comandos apenas em um servidor específico (atualização instantânea).

1. No Discord, ative o **Modo Desenvolvedor** (Configurações → Avançado)
2. Clique com botão direito no seu servidor → **Copiar ID do Servidor**
3. Adicione no arquivo `.env`:

```env
GUILD_ID=seu_guild_id_aqui
```

**Nota:** Se você NÃO adicionar `GUILD_ID`, os comandos serão registrados globalmente (disponíveis em todos os servidores, mas demora até 1 hora para aparecer).

### 3. Registrar os Comandos

Execute o script de deploy:

```bash
npm run deploy
```

Você deve ver:
```
🔄 Registrando 4 comandos slash...
✅ 4 comandos registrados no servidor (GUILD_ID: ...)
💡 Os comandos estão disponíveis APENAS neste servidor
```

### 4. Testar no Discord

1. Abra o Discord e vá para o servidor configurado
2. Digite `/` em qualquer canal
3. Os comandos do seu bot aparecerão na lista! 🎉

## 📝 Comandos Disponíveis

Após o deploy, estes comandos estarão disponíveis:

- `/ping` - Verifica a latência do bot
- `/ola` - Recebe uma saudação do bot
- `/servidor` - Mostra informações detalhadas do servidor
- `/ajuda` - Lista todos os comandos disponíveis

## 🛠️ Adicionar Novos Slash Commands

### 1. Editar `deploy-commands.js`

Adicione o novo comando no array `commands`:

```javascript
const commands = [
  // ... comandos existentes
  {
    name: 'meucomando',
    description: 'Descrição do meu comando',
  },
];
```

### 2. Editar `index.js`

Adicione o handler no evento `InteractionCreate`:

```javascript
case 'meucomando':
  await interaction.reply('Resposta do meu comando!');
  break;
```

### 3. Rodar deploy novamente

```bash
npm run deploy
```

Os novos comandos aparecerão imediatamente no Discord (se usando GUILD_ID).

## 🌍 Comandos Globais vs. Guild

### Guild Commands (Recomendado para desenvolvimento)

**Vantagens:**
- ✅ Atualização instantânea
- ✅ Ideal para testes
- ✅ Não polui outros servidores

**Como usar:**
- Configure `GUILD_ID` no `.env`
- Execute `npm run deploy`

### Global Commands (Para produção)

**Vantagens:**
- ✅ Disponível em todos os servidores
- ✅ Não precisa registrar por servidor

**Desvantagens:**
- ❌ Demora até 1 hora para atualizar
- ❌ Não ideal para testes

**Como usar:**
- Remova ou comente `GUILD_ID` do `.env`
- Execute `npm run deploy`

## 🔧 Comandos com Opções (Parâmetros)

Você pode adicionar parâmetros aos comandos:

```javascript
{
  name: 'saudar',
  description: 'Saúda um usuário',
  options: [
    {
      name: 'usuario',
      type: 6, // Type 6 = USER
      description: 'Usuário para saudar',
      required: true,
    },
  ],
}
```

No handler:

```javascript
case 'saudar':
  const user = interaction.options.getUser('usuario');
  await interaction.reply(`Olá, ${user}!`);
  break;
```

### Tipos de Opções Comuns

- `3` - STRING (texto)
- `4` - INTEGER (número inteiro)
- `5` - BOOLEAN (verdadeiro/falso)
- `6` - USER (mencionar usuário)
- `7` - CHANNEL (canal)
- `8` - ROLE (cargo)

## 🐛 Problemas Comuns

### Comandos não aparecem no Discord

**Soluções:**
1. Verifique se `CLIENT_ID` está correto no `.env`
2. Confirme que você rodou `npm run deploy` com sucesso
3. Se usando global, aguarde até 1 hora
4. Reabra o Discord (feche completamente e abra de novo)

### Erro "An invalid token was provided"

**Soluções:**
1. Verifique se `DISCORD_TOKEN` está correto no `.env`
2. Regenere o token no Discord Developer Portal se necessário

### Erro ao executar comando

**Soluções:**
1. Verifique se o nome do comando no `deploy-commands.js` é EXATAMENTE igual ao do `switch case` no `index.js`
2. Veja o console/terminal para detalhes do erro

## 📚 Recursos

- [Documentação Slash Commands](https://discord.js.org/docs/packages/builders/main/SlashCommandBuilder:Class)
- [Guia discord.js](https://discordjs.guide/creating-your-bot/slash-commands.html)
- [Discord API Docs](https://discord.com/developers/docs/interactions/application-commands)

## 💡 Dicas

1. **Durante desenvolvimento:** Use `GUILD_ID` para atualizações instantâneas
2. **Em produção:** Use comandos globais
3. **Organize:** Quando tiver muitos comandos, crie uma pasta `commands/` e separe cada comando em um arquivo
4. **Valide:** Use `ephemeral: true` para respostas visíveis apenas ao usuário que executou
5. **Feedback:** Sempre responda à interação em até 3 segundos (use `defer` se precisar de mais tempo)

---

**Exemplo de resposta ephemeral (só quem executou vê):**

```javascript
await interaction.reply({ 
  content: 'Esta mensagem só você vê!', 
  ephemeral: true 
});
```
