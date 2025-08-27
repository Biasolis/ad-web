# AD Panel (Node.js)

Painel web para gerenciar Active Directory sem acessar o servidor diretamente.

## Recursos
- Login via **LDAP/AD** (autenticação com suas credenciais do AD).
- Controle de acesso por **grupo permitido** (opcional).
- **CRUD básico de usuários**: listar, criar, redefinir senha, habilitar/desabilitar, adicionar/remover grupo.
- **Grupos**: listar e criar grupos.
- Sessões e UI simples (EJS).

## Requisitos
- Acesso ao seu Domain Controller via **LDAP (389)** ou **LDAPS (636)**.
- Uma **conta de serviço** no AD com permissões para: consultar, criar usuários, alterar senha, habilitar/desabilitar e gerenciar grupos.
- Node.js 18+ ou Docker.

## Configuração
1. Copie o arquivo `.env.example` para `.env` e edite os valores:
```
cp .env.example .env
```
2. Garanta que o `DEFAULT_USER_OU` e os grupos `PANEL_ALLOWED_GROUP_CN` / `PANEL_ADMIN_GROUP_CN` existem no AD (ou ajuste).

## Executar (Node)
```
npm install
npm run start
```
Acesse http://localhost:3000

## Executar (Docker)
```
docker compose up -d --build
```

## Observações
- Para **LDAPS**, use `LDAP_URL=ldaps://SEU-DC.local` e garanta que o DC possui certificado adequado.
- Em produção, gere uma `SESSION_SECRET` forte.
- Este projeto usa [activedirectory2](https://www.npmjs.com/package/activedirectory2) e [passport-ldapauth](https://www.npmjs.com/package/passport-ldapauth).
