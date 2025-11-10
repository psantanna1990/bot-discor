# Bot Discord - Guia Completo para Iniciantes

Um bot simples para Discord criado com Node.js e discord.js.

## 📋 Pré-requisitos

- Node.js (versão 16 ou superior) - [Baixar aqui](https://nodejs.org/)
- Uma conta no Discord
- Conhecimentos básicos de terminal/linha de comando

## 🚀 Configuração Inicial

### 1. Criar o Bot no Discord Developer Portal

1. Acesse [Discord Developer Portal](https://discord.com/developers/applications)
2. Clique em **"New Application"**
3. Dê um nome ao seu bot e clique em **"Create"**
4. Vá até a aba **"Bot"** no menu lateral
5. Clique em **"Add Bot"** e confirme
6. Em **"Privileged Gateway Intents"**, ative:
   - ✅ Presence Intent
   - ✅ Server Members Intent
   - ✅ Message Content Intent
7. Clique em **"Reset Token"** e copie o token (guarde-o em segredo!)

### 2. Adicionar o Bot ao Seu Servidor

1. No Developer Portal, vá até a aba **"OAuth2"** → **"URL Generator"**
2. Em **"Scopes"**, selecione:
   - ✅ `bot`
   - ✅ `applications.commands`
3. Em **"Bot Permissions"**, selecione as permissões necessárias:
   - ✅ Read Messages/View Channels
   - ✅ Send Messages
   - ✅ Read Message History
   - ✅ Add Reactions
4. Copie a URL gerada na parte inferior e abra em seu navegador
5. Uma página do Discord vai abrir
6. No dropdown **"Adicionar ao Servidor"**, selecione seu servidor
7. Revise as permissões e clique em **"Autorizar"**
8. Complete o captcha se aparecer

### 3. Configurar o Projeto

1. **Instalar dependências:**
   ```bash
   npm install
   ```

2. **Criar arquivo de configuração:**
   ```bash
   cp .env.example .env
   ```

3. **Editar o arquivo `.env`:**
   Abra o arquivo `.env` e cole o token do seu bot:
   ```
   DISCORD_TOKEN=seu_token_aqui
   ```

4. **(Opcional) Adicionar GUILD_ID:**
   Para encontrar o ID do servidor:
   - Ative o **Modo Desenvolvedor** no Discord (Configurações → Avançado)
   - Clique com botão direito no servidor → **"Copiar ID do Servidor"**
   - Cole no `.env`: `GUILD_ID=seu_id_aqui`

## ▶️ Executar o Bot

```bash
npm start
```

Você deve ver a mensagem: `✅ Bot conectado como [Nome do Bot]#0000`

## 📝 Comandos Disponíveis

- `!ping` - Verifica se o bot está respondendo
- `!ola` ou `!olá` - Recebe uma saudação
- `!servidor` - Mostra informações do servidor
- `!ajuda` - Lista todos os comandos

## 🛠️ Personalização

### Adicionar Novos Comandos

Edite o arquivo `index.js` e adicione novos comandos no evento `MessageCreate`:

```javascript
if (message.content === '!seucomando') {
  await message.reply('Sua resposta aqui!');
}
```

### Mudar o Prefixo dos Comandos

Atualmente o bot usa `!` como prefixo. Para mudar, substitua todas as ocorrências de `!` no código.

### Adicionar Mensagem de Boas-Vindas

Descomente as linhas no evento `GuildMemberAdd` no arquivo `index.js` e ajuste o nome do canal.

## 💰 Custos

**Criar e manter um bot no Discord é GRATUITO!** 🎉

- ✅ Criar o bot - Grátis
- ✅ Usar a API do Discord - Grátis
- ✅ Adicionar em servidores - Grátis
- ✅ Rodar no seu computador - Grátis

💡 **Opcional:** Se quiser manter o bot online 24/7, você pode:
- Deixar seu computador ligado (grátis)
- Usar serviços de hospedagem gratuitos (Railway, Oracle Cloud)
- Pagar por hospedagem profissional (~$4-10/mês)

## 📚 Recursos Úteis

- [Documentação discord.js](https://discord.js.org/)
- [Discord.js Guide](https://discordjs.guide/)
- [Discord Developer Portal](https://discord.com/developers/docs/intro)

## ⚠️ Segurança

- **NUNCA** compartilhe seu token do bot
- **NUNCA** faça commit do arquivo `.env` no Git
- Se seu token vazar, regenere-o imediatamente no Developer Portal

## 🐛 Problemas Comuns

### "Error: Used disallowed intents"
- Certifique-se de ativar as "Privileged Gateway Intents" no Developer Portal

### "Error: An invalid token was provided"
- Verifique se o token no arquivo `.env` está correto
- Regenere o token no Developer Portal se necessário

### Bot não responde aos comandos
- Verifique se a intent "Message Content" está ativada
- Certifique-se de que o bot tem permissão para ler e enviar mensagens no canal

### Bot aparece offline
- Certifique-se de que o comando `npm start` está rodando
- Verifique se não há erros no terminal

## 📄 Licença

ISC
