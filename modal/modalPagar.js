const { EmbedBuilder, MessageFlags } = require('discord.js');

/**
 * Valida e formata valor monetário
 * @param {string|number} valor - Valor a ser validado
 * @returns {Object} { valido: boolean, valorFormatado: string, valorNumerico: number }
 */
function validarValor(valor) {
  // Converte para string se for número
  valor = String(valor).trim();
  
  // Substitui vírgula por ponto
  valor = valor.replace(',', '.');
  
  // Remove caracteres não numéricos exceto ponto
  valor = valor.replace(/[^\d.]/g, '');
  
  // Converte para número
  const valorNumerico = parseFloat(valor);
  
  // Valida
  if (isNaN(valorNumerico) || valorNumerico <= 0) {
    return { valido: false, valorFormatado: null, valorNumerico: null };
  }
  
  // Formata para moeda brasileira
  const valorFormatado = valorNumerico.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
  
  return { valido: true, valorFormatado, valorNumerico };
}

/**
 * Salva imagem (print de comprovante) na pasta imagens
 * @param {string} url - URL do anexo do Discord
 * @param {string} nomeArquivo - Nome base do arquivo
 * @returns {Promise<string>} Caminho do arquivo salvo
 */
async function salvarPrintPagamento(url, nomeArquivo) {
  const fs = require('fs');
  const path = require('path');
  const https = require('https');

  const pastaImagens = path.join(__dirname, '..', 'imagens');
  
  // Criar pasta se não existir
  if (!fs.existsSync(pastaImagens)) {
    fs.mkdirSync(pastaImagens, { recursive: true });
  }

  // Extrair extensão da URL
  const extensao = path.extname(new URL(url).pathname) || '.jpg';
  const caminhoCompleto = path.join(pastaImagens, `${nomeArquivo}${extensao}`);

  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Erro ao baixar imagem: ${response.statusCode}`));
        return;
      }

      const stream = fs.createWriteStream(caminhoCompleto);
      response.pipe(stream);

      stream.on('finish', () => {
        stream.close();
        resolve(caminhoCompleto);
      });

      stream.on('error', (err) => {
        fs.unlink(caminhoCompleto, () => {});
        reject(err);
      });
    }).on('error', reject);
  });
}

/**
 * Processa o comando de pagamento
 * @param {ChatInputCommandInteraction} interaction - Interação do comando
 */
async function processarPagamento(interaction) {
  try {
    // Pegar os parâmetros do comando
    const nome = interaction.options.getString('nome');
    const valorInput = interaction.options.getString('valor');

    // Validar e formatar valor
    const { valido, valorFormatado, valorNumerico } = validarValor(valorInput);
    
    if (!valido) {
      await interaction.reply({ 
        content: '❌ Valor inválido! Use apenas números. Exemplos válidos: 150, 150.00', 
        flags: MessageFlags.Ephemeral
      });
      return;
    }

    // Responder ao comando confirmando os dados
    await interaction.reply({
      content: `✅ **Dados do pagamento recebidos!**\n\n💰 Valor: ${valorFormatado}\n👤 Destinatário: ${nome}\n\n📸 **Agora envie o print do comprovante** (você tem 60 segundos)`,
      ephemeral: true
    });

    // Criar coletor de mensagens para receber o print
    const filter = (m) => m.author.id === interaction.user.id && m.attachments.size > 0;
    const collector = interaction.channel.createMessageCollector({ 
      filter, 
      time: 60000, // 60 segundos
      max: 1 
    });

    collector.on('collect', async (message) => {
      const attachment = message.attachments.first();
      
      // Verificar se é uma imagem
      if (!attachment.contentType?.startsWith('image/')) {
        await message.reply('❌ Por favor, envie apenas imagens (print do comprovante)!');
        return;
      }

      try {
        // Salvar o print
        const timestamp = Date.now();
        const nomeArquivo = `pagamento_${interaction.user.id}_${timestamp}`;
        const caminhoPrint = await salvarPrintPagamento(attachment.url, nomeArquivo);

        console.log(`✅ Print de pagamento salvo em: ${caminhoPrint}`);

        // Criar embed final com todos os dados
        const pagamentoEmbed = new EmbedBuilder()
          .setColor('#00D166') // Verde do dinheiro
          .setTitle('✅ Pagamento Registrado com Sucesso!')
          .setDescription('Os seguintes dados foram registrados:')
          .addFields(
            { name: '💰 Valor', value: valorFormatado, inline: true },
            { name: '👤 Destinatário', value: nome, inline: true },
            { name: '🖼️ Comprovante', value: `Salvo em: \`${caminhoPrint}\``, inline: false },
            { name: '👨‍💼 Registrado por', value: interaction.member.displayName, inline: true },
            { name: '📅 Data/Hora', value: new Date().toLocaleString('pt-BR'), inline: true }
          )
          .setImage(attachment.url) // Mostra o print no embed
          .setFooter({ 
            text: `Pagamento ID: ${timestamp}`,
            iconURL: interaction.user.displayAvatarURL()
          })
          .setTimestamp();

        // Enviar confirmação final
        await message.reply({ embeds: [pagamentoEmbed] });

        // Log no console
        console.log('💰 Novo pagamento registrado:');
        console.log(`  Valor: ${valorFormatado} (${valorNumerico})`);
        console.log(`  Destinatário: ${nome}`);
        console.log(`  Comprovante: ${caminhoPrint}`);
        console.log(`  Registrado por: ${interaction.user.tag} (${interaction.user.id})`);
        console.log(`  Data/Hora: ${new Date().toLocaleString('pt-BR')}`);

      } catch (error) {
        console.error('Erro ao salvar print:', error);
        await message.reply('❌ Erro ao salvar o comprovante! Tente novamente.');
      }
    });

    collector.on('end', (collected) => {
      if (collected.size === 0) {
        interaction.followUp({ 
          content: '⏱️ Tempo esgotado! Pagamento registrado sem comprovante.', 
          ephemeral: true 
        });

        // Salvar pagamento sem comprovante
        console.log('💰 Pagamento sem comprovante:');
        console.log(`  Valor: ${valorFormatado} (${valorNumerico})`);
        console.log(`  Destinatário: ${nome}`);
        console.log(`  Registrado por: ${interaction.user.tag} (${interaction.user.id})`);
        console.log(`  Data/Hora: ${new Date().toLocaleString('pt-BR')}`);
      }
    });

  } catch (error) {
    console.error('Erro ao processar pagamento:', error);
    
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({ 
        content: '❌ Erro ao processar o pagamento!', 
        flags: MessageFlags.Ephemeral
      });
    }
  }
}

module.exports = {
  processarPagamento,
  validarValor,
  salvarPrintPagamento
};
