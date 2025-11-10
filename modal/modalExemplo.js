const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder, MessageFlags } = require('discord.js');

/**
 * Cria e retorna o modal de formulário
 * @returns {ModalBuilder} Modal configurado
 */
function criarModalFormulario() {
  // Criar o Modal (popup)
  const modal = new ModalBuilder()
    .setCustomId('cadastroModal')
    .setTitle('📋 Formulário de Cadastro');

  // Campo: Nome do usuário
  const nomeInput = new TextInputBuilder()
    .setCustomId('nomeUsuario')
    .setLabel('Nome completo')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Digite seu nome completo')
    .setRequired(true)
    .setMaxLength(100);

  // Campo: Data (formato DD/MM/AAAA)
  const dataInput = new TextInputBuilder()
    .setCustomId('dataEvento')
    .setLabel('Data (DD/MM/AAAA)')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Ex: 25/12/2025')
    .setRequired(true)
    .setMaxLength(10)
    .setMinLength(10);

  // Campo: Email
  const emailInput = new TextInputBuilder()
    .setCustomId('emailUsuario')
    .setLabel('Email (opcional)')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('seu@email.com')
    .setRequired(false)
    .setMaxLength(100);

  // Campo: Observações/Descrição
  const observacoesInput = new TextInputBuilder()
    .setCustomId('observacoes')
    .setLabel('Observações')
    .setStyle(TextInputStyle.Paragraph)
    .setPlaceholder('Informações adicionais (opcional)')
    .setRequired(false)
    .setMaxLength(500);

  // Criar ActionRows (cada linha do formulário)
  const primeiraLinha = new ActionRowBuilder().addComponents(nomeInput);
  const segundaLinha = new ActionRowBuilder().addComponents(dataInput);
  const terceiraLinha = new ActionRowBuilder().addComponents(emailInput);
  const quartaLinha = new ActionRowBuilder().addComponents(observacoesInput);

  // Adicionar as linhas ao modal
  modal.addComponents(primeiraLinha, segundaLinha, terceiraLinha, quartaLinha);

  return modal;
}

/**
 * Valida o formato da data DD/MM/AAAA
 * @param {string} data - Data a ser validada
 * @returns {boolean} True se válida, false caso contrário
 */
function validarData(data) {
  const dataRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  return dataRegex.test(data);
}

/**
 * Salva imagem do Discord na pasta imagens
 * @param {string} url - URL do anexo do Discord
 * @param {string} nomeArquivo - Nome base do arquivo
 * @returns {Promise<string>} Caminho do arquivo salvo
 */
async function salvarImagemDiscord(url, nomeArquivo) {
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
 * Processa o envio do modal de cadastro
 * @param {ModalSubmitInteraction} interaction - Interação do modal
 */
async function processarCadastroModal(interaction) {
  try {
    // Pegar os valores enviados pelo usuário
    const nome = interaction.fields.getTextInputValue('nomeUsuario');
    const data = interaction.fields.getTextInputValue('dataEvento');
    const email = interaction.fields.getTextInputValue('emailUsuario') || 'Não informado';
    const observacoes = interaction.fields.getTextInputValue('observacoes') || 'Nenhuma';

    // Validar formato da data (DD/MM/AAAA)
    if (!validarData(data)) {
      await interaction.reply({ 
        content: '❌ Data inválida! Use o formato DD/MM/AAAA (ex: 25/12/2025)', 
        flags: MessageFlags.Ephemeral
      });
      return;
    }

    // Responder ao modal confirmando os dados
    await interaction.reply({
      content: `✅ **Dados recebidos!**\n\n👤 Nome: ${nome}\n📅 Data: ${data}\n📧 Email: ${email}\n\n📸 **Agora envie a imagem** (você tem 60 segundos)`,
      ephemeral: true
    });

    // Criar coletor de mensagens para receber a imagem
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
        await message.reply('❌ Por favor, envie apenas imagens!');
        return;
      }

      try {
        // Salvar a imagem
        const timestamp = Date.now();
        const nomeArquivo = `cadastro_${interaction.user.id}_${timestamp}`;
        const caminhoImagem = await salvarImagemDiscord(attachment.url, nomeArquivo);

        console.log(`✅ Imagem salva em: ${caminhoImagem}`);

        // Criar embed final com todos os dados
        const cadastroEmbed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ Cadastro Realizado com Sucesso!')
          .setDescription('Os seguintes dados foram registrados:')
          .addFields(
            { name: '👤 Nome', value: nome, inline: false },
            { name: '📅 Data', value: data, inline: true },
            { name: '📧 Email', value: email, inline: true },
            { name: '📝 Observações', value: observacoes, inline: false },
            { name: '🖼️ Imagem', value: `Salva em: \`${caminhoImagem}\``, inline: false }
          )
          .setImage(attachment.url) // Mostra a imagem no embed
          .setFooter({ 
            text: `Cadastrado por ${interaction.user.tag}`,
            iconURL: interaction.user.displayAvatarURL()
          })
          .setTimestamp();

        // Enviar confirmação final
        await message.reply({ embeds: [cadastroEmbed] });

        // Log no console
        console.log('📋 Novo cadastro:');
        console.log(`  Nome: ${nome}`);
        console.log(`  Data: ${data}`);
        console.log(`  Email: ${email}`);
        console.log(`  Imagem: ${caminhoImagem}`);
        console.log(`  Observações: ${observacoes}`);
        console.log(`  Por: ${interaction.user.tag} (${interaction.user.id})`);

      } catch (error) {
        console.error('Erro ao salvar imagem:', error);
        await message.reply('❌ Erro ao salvar a imagem! Tente novamente.');
      }
    });

    collector.on('end', (collected) => {
      if (collected.size === 0) {
        interaction.followUp({ 
          content: '⏱️ Tempo esgotado! Cadastro salvo sem imagem.', 
          ephemeral: true 
        });

        // Salvar cadastro sem imagem
        console.log('📋 Cadastro sem imagem:');
        console.log(`  Nome: ${nome}`);
        console.log(`  Data: ${data}`);
        console.log(`  Email: ${email}`);
        console.log(`  Observações: ${observacoes}`);
        console.log(`  Por: ${interaction.user.tag} (${interaction.user.id})`);
      }
    });

  } catch (error) {
    console.error('Erro ao processar modal:', error);
    await interaction.reply({ 
      content: '❌ Erro ao processar o formulário!', 
      flags: MessageFlags.Ephemeral
    });
  }
}

module.exports = {
  criarModalFormulario,
  processarCadastroModal,
  validarData,
  salvarImagemDiscord
};