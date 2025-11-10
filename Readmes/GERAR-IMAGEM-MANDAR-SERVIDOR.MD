# 🚀 Como Gerar a Imagem Docker do Bot Discord

Este guia mostra como criar a imagem Docker do projeto e salvar o arquivo `.tar` na pasta `target/`, usando a versão definida no [`package.json`](../package.json).

---

## 1️⃣ Preparar o Ambiente

- Certifique-se de ter o Docker instalado ([instalar aqui](https://docs.docker.com/get-docker/))
- Abra o terminal na raiz do projeto

---

## 2️⃣ Definir a Versão da Imagem

A versão será igual ao campo `"version"` do [`package.json`](../package.json):

Exemplo:
```json
"version": "1.0.0"
```

---

## 3️⃣ Gerar a Imagem Docker

Execute o comando abaixo, substituindo `<seu-usuario>` pelo seu nome de usuário (opcional):

```sh
docker build -t discord-bot:$(jq -r .version package.json) .
```

Se não tiver o `jq` instalado, você pode usar manualmente:

```sh
docker build -t discord-bot:1.0.0 .
```

---

## 4️⃣ Salvar a Imagem em um Arquivo `.tar` na Pasta `target/`

Crie a pasta `target` se não existir:

```sh
mkdir -p target
```

Exporte a imagem para o arquivo:

```sh
docker save discord-bot:$(jq -r .version package.json) -o target/discord-bot-$(jq -r .version package.json).tar
```

Ou manualmente:

```sh
docker save discord-bot:1.0.0 -o target/discord-bot-1.0.0.tar
```

---

## 5️⃣ Transferir para o Servidor via SSH

No seu computador, execute:

```sh
scp target/discord-bot-1.0.0.tar usuario@ip_do_servidor:/caminho/destino/
```

---

## 6️⃣ Carregar a Imagem no Servidor

No servidor, rode:

```sh
docker load -i /caminho/destino/discord-bot-1.0.0.tar
```

---

## 7️⃣ Executar o Container

No servidor, configure as variáveis de ambiente (exemplo usando arquivo `.env`):

```sh
docker run --env-file /caminho/destino/.env discord-bot:1.0.0
```

Ou passando variáveis manualmente:

```sh
docker run -e DISCORD_TOKEN=seu_token -e CLIENT_ID=seu_id discord-bot:1.0.0
```

---

## ✅ Pronto!

Seu bot estará rodando no servidor via Docker!

---

**Referências:**
- [Documentação Docker](https://docs.docker.com/)
- [discord.js](https://discord.js.org/)