FROM node:20-alpine

WORKDIR /app

COPY package.json ./

# Remove package-lock.json if it was copied (though we only copied package.json above if we change the COPY command, but let's stick to safe pattern)
# Actually, better to just copy package.json and not package-lock.json to avoid the issue entirely.
# But COPY package*.json is standard. Let's just remove it.
RUN rm -f package-lock.json

RUN npm install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]
