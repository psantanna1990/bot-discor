# Comando /pagar - Documentação

## Visão Geral

O comando `/pagar` permite registrar pagamentos no bot Discord, solicitando informações do destinatário, valor monetário e um comprovante/print do pagamento.

## Como Usar

### Sintaxe

```
/pagar nome:<destinatário> valor:<valor_monetário>
```

### Exemplos

```
/pagar nome:João Silva valor:150
/pagar nome:Maria Santos valor:1500.50
/pagar nome:Pedro Costa valor:250,00
```

## Fluxo de Funcionamento

### 1. Execução do Comando

O usuário executa o comando com os parâmetros obrigatórios:
- **nome**: Nome do destinatário do pagamento (texto)
- **valor**: Valor monetário do pagamento (aceita formatos: 150, 150.00, 150,50)

### 2. Validação do Valor

O bot valida e formata o valor monetário:
- Remove espaços em branco
- Aceita tanto vírgula (,) quanto ponto (.) como separador decimal
- Converte para o formato brasileiro: `R$ XXX,XX`
- Sempre exibe 2 casas decimais

**Formatos aceitos:**
- `150` → `R$ 150,00`
- `150.50` → `R$ 150,50`
- `1500,75` → `R$ 1.500,75`
- `1500.00` → `R$ 1.500,00`

### 3. Confirmação Inicial

O bot responde com uma mensagem privada (ephemeral) contendo:
- ✅ Confirmação do recebimento dos dados
- 💰 Valor formatado
- 👤 Nome do destinatário
- 📸 Solicitação do comprovante

### 4. Envio do Comprovante

O usuário tem **60 segundos** para enviar uma imagem no mesmo canal:
- Formatos aceitos: PNG, JPG, JPEG, GIF, WEBP
- A imagem deve ser enviada como anexo (attachment)
- Apenas a primeira imagem enviada será processada

### 5. Processamento da Imagem

O bot:
1. Captura a imagem enviada
2. Valida o formato do arquivo
3. Faz download da imagem dos servidores do Discord
4. Salva no diretório `/imagens/` com o nome: `pagamento_<USER_ID>_<TIMESTAMP>.<extensão>`

**Exemplo de nome de arquivo:**
```
pagamento_123456789012345678_1699200000000.png
```

### 6. Confirmação Final

O bot envia um embed verde (#00D166) contendo:
- 💰 **Valor do Pagamento**: R$ formatado
- 👤 **Destinatário**: Nome informado
- 👤 **Registrado por**: Menção ao usuário que executou o comando
- 📸 **Comprovante**: Imagem do print/comprovante
- ⏰ **Timestamp**: Data e hora do registro

## Estrutura de Arquivos

### `/home/psantanna/Dev/bots/modal/modalPagar.js`

Módulo responsável pela lógica do comando `/pagar`:

```javascript
const { EmbedBuilder, MessageFlags } = require('discord.js');
const fs = require('fs');
const https = require('https');
const path = require('path');

// Função principal que processa o pagamento
async function processarPagamento(interaction) {
    // Extrai os parâmetros do comando
    // Valida o valor monetário
    // Responde ao usuário solicitando o comprovante
    // Cria um collector para aguardar a imagem (60s)
    // Processa e salva a imagem
    // Envia confirmação final com embed
}

// Valida e formata valores monetários
function validarValor(valorString) {
    // Remove espaços
    // Converte vírgula para ponto
    // Valida se é um número
    // Formata para Real brasileiro
}

// Salva a imagem do comprovante
function salvarPrintPagamento(url, userId) {
    // Cria diretório /imagens se não existir
    // Determina a extensão do arquivo
    // Faz download via HTTPS
    // Salva no sistema de arquivos
}
```

### Integração no `index.js`

```javascript
const { processarPagamento } = require('./modal/modalPagar');

// No handler de InteractionCreate
if (interaction.isChatInputCommand()) {
    switch(commandName) {
        case 'pagar':
            await processarPagamento(interaction);
            break;
        // ... outros comandos
    }
}
```

### Registro no `deploy-commands.js`

```javascript
{
    name: 'pagar',
    description: 'Registra um pagamento com nome, valor e print do comprovante',
    options: [
        {
            name: 'nome',
            description: 'Nome do destinatário do pagamento',
            type: 3, // STRING
            required: true
        },
        {
            name: 'valor',
            description: 'Valor do pagamento (ex: 150, 150.50, 1500,00)',
            type: 3, // STRING
            required: true
        }
    ]
}
```

## Tratamento de Erros

### Valor Inválido
Se o valor informado não for um número válido:
```
❌ Valor inválido! Use números como: 150, 150.50 ou 1500,00
```

### Timeout (60 segundos)
Se o usuário não enviar a imagem em 60 segundos:
```
⏱️ Tempo esgotado! Você não enviou o print a tempo.
Execute o comando /pagar novamente.
```

### Imagem Inválida
Se a mensagem não contiver uma imagem válida:
```
❌ Por favor, envie uma imagem válida (PNG, JPG, JPEG, GIF ou WEBP).
```

### Erro ao Salvar
Se houver erro ao fazer download ou salvar a imagem:
```
❌ Erro ao salvar o print: [mensagem de erro]
```

## Armazenamento

### Diretório de Imagens
- **Localização**: `/home/psantanna/Dev/bots/imagens/`
- **Padrão de nomenclatura**: `pagamento_<USER_ID>_<TIMESTAMP>.<extensão>`
- **Criação automática**: O diretório é criado automaticamente se não existir

### Exemplo de Estrutura
```
/home/psantanna/Dev/bots/
├── imagens/
│   ├── pagamento_1435381183352537088_1699200123456.png
│   ├── pagamento_1435381183352537088_1699200234567.jpg
│   └── cadastro_1435381183352537088_1699199876543.png
├── modal/
│   ├── modalExemplo.js
│   └── modalPagar.js
└── index.js
```

## Segurança e Privacidade

1. **Mensagens Efêmeras**: A confirmação inicial é enviada como mensagem privada (somente o usuário que executou o comando vê)
2. **Identificação por User ID**: Arquivos são salvos com o ID do Discord do usuário para rastreabilidade
3. **Validação de Formato**: Apenas formatos de imagem conhecidos são aceitos
4. **Timeout de Segurança**: O collector expira após 60 segundos para evitar uso de memória indefinido

## Melhorias Futuras Possíveis

- [ ] Adicionar banco de dados para registrar metadados dos pagamentos
- [ ] Implementar listagem de histórico de pagamentos
- [ ] Adicionar categorias de pagamento
- [ ] Permitir cancelamento/edição de pagamentos
- [ ] Gerar relatórios mensais de pagamentos
- [ ] Adicionar notificações para administradores
- [ ] Implementar aprovação de pagamentos por moderadores
- [ ] Adicionar suporte a múltiplos comprovantes

## Referências

- **discord.js v14**: [Documentação Oficial](https://discord.js.org/)
- **Message Collectors**: [Guia de Collectors](https://discordjs.guide/popular-topics/collectors.html)
- **Slash Commands**: [Guia de Slash Commands](https://discordjs.guide/interactions/slash-commands.html)
- **Embeds**: [Guia de Embeds](https://discordjs.guide/popular-topics/embeds.html)

---

**Última atualização**: 05/11/2025  
**Versão do Bot**: 1.0.0  
**Autor**: Desenvolvido durante sessão de assistência do GitHub Copilot
