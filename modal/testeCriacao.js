const { EmbedBuilder } = require('discord.js');

/**
 * Processa o comando testeCriacao
 * Retorna a data atual e o nome do usuário que acionou o comando
 * @param {Interaction} interaction - A interação do Discord
 */
async function processarTesteCriacao(interaction) {
    try {
        // Obtém o usuário que acionou o comando
        const usuario = interaction.user;
        
        // Obtém a data e hora atual
        const dataAtual = new Date();
        
        // Formata a data no padrão brasileiro (DD/MM/YYYY HH:MM:SS)
        const dataFormatada = dataAtual.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZone: 'America/Sao_Paulo'
        });

        // Cria um embed com as informações
        const embed = new EmbedBuilder()
            .setColor('#5865F2') // Cor azul do Discord (blurple)
            .setTitle('📋 Teste de Criação')
            .setDescription('Informações do comando acionado')
            .addFields(
                {
                    name: '👤 Usuário',
                    value: `${usuario.tag}\n(ID: ${usuario.id})`,
                    inline: false
                },
                {
                    name: '📅 Data e Hora',
                    value: dataFormatada,
                    inline: false
                },
                {
                    name: '🌐 Timestamp',
                    value: `<t:${Math.floor(dataAtual.getTime() / 1000)}:F>`,
                    inline: false
                }
            )
            .setThumbnail(usuario.displayAvatarURL({ dynamic: true }))
            .setFooter({ 
                text: `Acionado por ${usuario.username}`,
                iconURL: usuario.displayAvatarURL({ dynamic: true })
            })
            .setTimestamp();

        // Responde com o embed
        await interaction.reply({ embeds: [embed] });

    } catch (error) {
        console.error('Erro ao processar testeCriacao:', error);
        
        // Tenta responder com mensagem de erro
        const mensagemErro = {
            content: '❌ Ocorreu um erro ao processar o comando testeCriacao.',
            ephemeral: true
        };

        if (interaction.replied || interaction.deferred) {
            await interaction.followUp(mensagemErro);
        } else {
            await interaction.reply(mensagemErro);
        }
    }
}

module.exports = { processarTesteCriacao };
