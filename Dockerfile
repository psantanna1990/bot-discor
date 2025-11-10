# Dockerfile para Discord Bot Node.js (Node 24)
FROM node:24-alpine

WORKDIR /app

# Copia arquivos de dependências
COPY package.json package-lock.json* ./

# Instala dependências de produção
RUN npm install --production

# Copia o restante do código
COPY . .

# NÃO copia o arquivo .env!
# Configure variáveis de ambiente usando --env-file ou -e no docker run

CMD ["npm", "start"]
