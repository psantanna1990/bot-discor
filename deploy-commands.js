require('dotenv').config();
const { REST, Routes } = require('discord.js');

// Definição dos slash commands
const commands = [
  {
    name: 'ping',
    description: 'Verifica a latência do bot',
  },
  {
    name: 'ola',
    description: 'Recebe uma saudação do bot',
  },
  {
    name: 'servidor',
    description: 'Mostra informações detalhadas do servidor',
  },
  {
    name: 'ajuda',
    description: 'Lista todos os comandos disponíveis',
  },
  {
    name: 'formulario',
    description: 'Abre um formulário interativo para cadastro de dados',
  },
  {
    name: 'pagar',
    description: 'Registra um pagamento com comprovante',
    options: [
      {
        name: 'nome',
        type: 3, // STRING
        description: 'Nome do destinatário do pagamento',
        required: true,
      },
      {
        name: 'valor',
        type: 3, // STRING
        description: 'Valor do pagamento (ex: 150.00 ou 1500,50)',
        required: true,
      },
    ],
  },
  {
    name: 'testecriacao',
    description: 'Retorna a data atual e o nome do usuário que acionou o comando',
  },
];

// Criar instância REST
const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

// Função para registrar comandos
(async () => {
  try {
    console.log(`🔄 Registrando ${commands.length} comandos slash...`);

    // Verificar se CLIENT_ID está configurado
    if (!process.env.CLIENT_ID) {
      console.error('❌ CLIENT_ID não encontrado no arquivo .env!');
      console.log('💡 Dica: Copie o Application ID do Discord Developer Portal');
      process.exit(1);
    }

    // Registrar comandos no escopo do guild (instantâneo) ou global
    if (process.env.GUILD_ID) {
      // Registro no guild (atualização instantânea - recomendado para testes)
      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
        { body: commands }
      );
      console.log(`✅ ${commands.length} comandos registrados no servidor (GUILD_ID: ${process.env.GUILD_ID})`);
      console.log('💡 Os comandos estão disponíveis APENAS neste servidor');
    } else {
      // Registro global (demora até 1 hora para propagar)
      await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID),
        { body: commands }
      );
      console.log(`✅ ${commands.length} comandos registrados globalmente`);
      console.log('⏰ Pode demorar até 1 hora para os comandos aparecerem em todos os servidores');
    }

    console.log('\n📝 Como usar:');
    console.log('1. Abra o Discord e vá para o servidor');
    console.log('2. Digite "/" em qualquer canal');
    console.log('3. Os comandos do bot aparecerão na lista!\n');

  } catch (error) {
    console.error('❌ Erro ao registrar comandos:', error);
    
    if (error.code === 'TokenInvalid') {
      console.log('💡 O token do bot está inválido. Verifique o arquivo .env');
    } else if (error.code === 50001) {
      console.log('💡 O bot não tem acesso ao servidor. Verifique se o GUILD_ID está correto');
    }
  }
})();
