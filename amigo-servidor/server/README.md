# Server (Excel storage)

Este pequeno servidor recebe POST em `/api/submit` com o JSON do formulário e salva as submissões em `server/data/submissions.xlsx`.

Como usar:

1. Instale dependências:

```bash
cd server
npm install
```

2. Inicie (padrão porta 3000):

```bash
npm start
```

3. Endpoint esperado:
- `POST /api/submit` — body JSON com `data` ou os campos diretamente: `{ data: { company, cnpj, segment, benefit, contact, whatsapp } }`.

O servidor cria a pasta `server/data/` e o arquivo `submissions.xlsx` automaticamente na primeira submissão.

Envio por e‑mail do Excel
- Se desejar que o servidor envie automaticamente o arquivo Excel por e‑mail após cada submissão, configure as variáveis de ambiente em `.env`:
	- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` (credenciais SMTP)
	- `REPORT_EMAIL` (endereço que receberá o relatório; ex.: nathan.ita@atibaia.sp.gov.br)
- Após configurar, reinicie o servidor; ao receber uma submissão ele tentará enviar o `server/data/submissions.xlsx` como anexo para `REPORT_EMAIL`.
