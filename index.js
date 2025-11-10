require('dotenv').config();
const { Client, GatewayIntentBits, Events, EmbedBuilder, MessageFlags } = require('discord.js');
const { criarModalFormulario, processarCadastroModal } = require('./modal/modalExemplo');
const { processarPagamento } = require('./modal/modalPagar');
const { processarTesteCriacao } = require('./modal/testeCriacao');

// Definição de comandos (centralizada para fácil manutenção)
const COMMANDS = [
  { 
    name: 'ping', 
    aliases: [], 
    description: 'Verifica se o bot está respondendo', 
    usage: '!ping',
    category: 'Utilitários'
  },
  { 
    name: 'ola', 
    aliases: ['olá'], 
    description: 'Recebe uma saudação personalizada', 
    usage: '!ola',
    category: 'Social'
  },
  { 
    name: 'servidor', 
    aliases: ['server'], 
    description: 'Mostra informações do servidor', 
    usage: '!servidor',
    category: 'Informação'
  },
  { 
    name: 'ajuda', 
    aliases: ['help', 'comandos'], 
    description: 'Mostra esta mensagem de ajuda', 
    usage: '!ajuda',
    category: 'Utilitários'
  },
  { 
    name: 'formulario', 
    aliases: ['form'], 
    description: 'Abre um formulário para cadastro de dados', 
    usage: '!formulario',
    category: 'Utilitários'
  },
  { 
    name: 'pagar', 
    aliases: ['pagamento'], 
    description: 'Registra um pagamento com comprovante', 
    usage: '!pagar',
    category: 'Financeiro'
  },
  { 
    name: 'testecriacao', 
    aliases: ['teste'], 
    description: 'Retorna a data atual e o nome do usuário', 
    usage: '!testecriacao',
    category: 'Teste'
  },
];

const PREFIX = '!';

// Criar cliente do Discord com as intenções necessárias
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

// Evento: Bot está pronto
client.once(Events.ClientReady, (c) => {
  console.log(`✅ Bot conectado como ${c.user.tag}`);
  console.log(`🤖 Pronto para servir em ${client.guilds.cache.size} servidor(es)`);
  console.log(`📝 ${COMMANDS.length} comandos disponíveis`);
  if (client.guilds.cache.size > 0) {
    console.log(`Servidores: ${client.guilds.cache.map(guild => guild.name).join(', ')}`);
  }
});



// Evento: Mensagem recebida
client.on(Events.MessageCreate, async (message) => {
  // Ignorar mensagens de outros bots
  if (message.author.bot) return;

  // Verificar se a mensagem começa com o prefixo
  if (!message.content.startsWith(PREFIX)) return;

  // Extrair comando e argumentos
  const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
  const commandName = args.shift().toLowerCase();

  // Encontrar comando (por nome ou alias)
  const command = COMMANDS.find(cmd => 
    cmd.name === commandName || cmd.aliases.includes(commandName)
  );

  // Se comando não existe, ignorar
  if (!command) return;

  try {
    // Executar comandos
    switch (command.name) {
      case 'ping':
        const sent = await message.reply('🏓 Pong!');
        const latency = sent.createdTimestamp - message.createdTimestamp;
        await sent.edit(`🏓 Pong! Latência: ${latency}ms | API: ${Math.round(client.ws.ping)}ms`);
        break;

      case 'ola':
        await message.reply(`👋 Olá, ${message.member.displayName}! Como posso ajudar?`);
        break;

      case 'servidor':
        const serverEmbed = new EmbedBuilder()
          .setColor('#5865F2')
          .setTitle(`📊 ${message.guild.name}`)
          .setThumbnail(message.guild.iconURL())
          .addFields(
            { name: '👥 Membros', value: `${message.guild.memberCount}`, inline: true },
            { name: '📅 Criado em', value: message.guild.createdAt.toLocaleDateString('pt-BR'), inline: true },
            { name: '👑 Dono', value: `<@${message.guild.ownerId}>`, inline: true },
            { name: '💬 Canais', value: `${message.guild.channels.cache.size}`, inline: true },
            { name: '😀 Emojis', value: `${message.guild.emojis.cache.size}`, inline: true },
            { name: '🆔 ID', value: message.guild.id, inline: true }
          )
          .setFooter({ text: `Servidor desde ${message.guild.createdAt.getFullYear()}` })
          .setTimestamp();
        
        await message.reply({ embeds: [serverEmbed] });
        break;

      case 'ajuda':
        // Agrupar comandos por categoria
        const categories = {};
        COMMANDS.forEach(cmd => {
          if (!categories[cmd.category]) {
            categories[cmd.category] = [];
          }
          categories[cmd.category].push(cmd);
        });

        const helpEmbed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('📚 Comandos Disponíveis')
          .setDescription(`Use o prefixo \`${PREFIX}\` antes de cada comando`)
          .setThumbnail(client.user.displayAvatarURL())
          .setTimestamp();

        // Adicionar campos por categoria
        for (const [category, cmds] of Object.entries(categories)) {
          const cmdList = cmds.map(c => {
            const aliases = c.aliases.length > 0 ? ` (${c.aliases.join(', ')})` : '';
            return `\`${c.usage}\`${aliases}\n${c.description}`;
          }).join('\n\n');
          
          helpEmbed.addFields({ name: `${category}`, value: cmdList, inline: false });
        }

        helpEmbed.setFooter({ 
          text: `Total de ${COMMANDS.length} comandos disponíveis`,
          iconURL: message.author.displayAvatarURL()
        });

        await message.reply({ embeds: [helpEmbed] });
        break;

      case 'formulario':
        await message.reply('❌ Este comando só funciona como slash command. Use `/formulario` no Discord!');
        break;
    }
  } catch (error) {
    console.error(`Erro ao executar comando ${command.name}:`, error);
    await message.reply('❌ Ocorreu um erro ao executar este comando!');
  }
});

// Evento: Novo membro no servidor
client.on(Events.GuildMemberAdd, (member) => {
  console.log(`✨ Novo membro: ${member.user.tag}`);

  // Você pode enviar uma mensagem de boas-vindas aqui
  // Exemplo: encontrar um canal específico e enviar mensagem
  // const channel = member.guild.channels.cache.find(ch => ch.name === 'boas-vindas');
  // if (channel) {
  //   channel.send(`Bem-vindo(a) ao servidor, ${member}! 🎉`);
  // }
});

// Evento: Slash Commands (Interações)
client.on(Events.InteractionCreate, async (interaction) => {
  // Handler para Slash Commands
  if (interaction.isChatInputCommand()) {
    const { commandName } = interaction;

    try {
      switch (commandName) {
        case 'ping':
          const timestamp = Date.now();
          await interaction.reply('🏓 Calculando...');
          const latency = Date.now() - timestamp;
          await interaction.editReply(`🏓 Pong! Latência: ${latency}ms | API: ${Math.round(client.ws.ping)}ms`);
          break;

        case 'ola':
          await interaction.reply(`👋 Olá, ${interaction.member.displayName}! Como posso ajudar?`);
          break;

        case 'servidor':
          const serverEmbed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle(`📊 ${interaction.guild.name}`)
            .setThumbnail(interaction.guild.iconURL())
            .addFields(
              { name: '👥 Membros', value: `${interaction.guild.memberCount}`, inline: true },
              { name: '📅 Criado em', value: interaction.guild.createdAt.toLocaleDateString('pt-BR'), inline: true },
              { name: '👑 Dono', value: `<@${interaction.guild.ownerId}>`, inline: true },
              { name: '💬 Canais', value: `${interaction.guild.channels.cache.size}`, inline: true },
              { name: '😀 Emojis', value: `${interaction.guild.emojis.cache.size}`, inline: true },
              { name: '🆔 ID', value: interaction.guild.id, inline: true }
            )
            .setFooter({ text: `Servidor desde ${interaction.guild.createdAt.getFullYear()}` })
            .setTimestamp();
          
          await interaction.reply({ embeds: [serverEmbed] });
          break;

        case 'ajuda':
          const helpEmbed = new EmbedBuilder()
            .setColor('#00FF00')
            .setTitle('📚 Comandos Disponíveis')
            .setDescription('Este bot suporta comandos por prefixo e slash commands!')
            .setThumbnail(client.user.displayAvatarURL())
            .addFields(
              { 
                name: '💬 Comandos por Prefixo', 
                value: `Use \`${PREFIX}\` antes do comando\nExemplo: \`${PREFIX}ping\``,
                inline: false
              },
              {
                name: '⚡ Slash Commands',
                value: 'Digite `/` e escolha um comando da lista\nExemplo: `/ping`',
                inline: false
              },
              {
                name: '📝 Lista de Comandos',
                value: COMMANDS.map(c => `\`${c.name}\` - ${c.description}`).join('\n'),
                inline: false
              }
            )
            .setFooter({ 
              text: `${COMMANDS.length} comandos disponíveis`,
              iconURL: interaction.user.displayAvatarURL()
            })
            .setTimestamp();

          await interaction.reply({ embeds: [helpEmbed] });
          break;

        case 'formulario':
          // Criar e mostrar o modal usando o módulo modalExemplo.js
          const modal = criarModalFormulario();
          await interaction.showModal(modal);
          break;

        case 'pagar':
          // Processar pagamento (parâmetros já estão na interaction)
          await processarPagamento(interaction);
          break;

        case 'testecriacao':
          // Processar teste de criação
          await processarTesteCriacao(interaction);
          break;

        default:
          await interaction.reply({ content: '❌ Comando não encontrado!', flags: MessageFlags.Ephemeral });
      }
    } catch (error) {
      console.error(`Erro ao executar slash command ${commandName}:`, error);
      const errorMessage = '❌ Ocorreu um erro ao executar este comando!';
      
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ content: errorMessage, flags: MessageFlags.Ephemeral });
      } else {
        await interaction.reply({ content: errorMessage, flags: MessageFlags.Ephemeral });
      }
    }
  }

  // Handler para quando o usuário submete o Modal
  if (interaction.isModalSubmit()) {
    if (interaction.customId === 'cadastroModal') {
      await processarCadastroModal(interaction);
    }
  }
});

// Login do bot
client.login(process.env.DISCORD_TOKEN);
