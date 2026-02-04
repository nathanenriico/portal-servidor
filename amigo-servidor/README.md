# Amigo do Servidor — Landing Page Template

Arquivo básico de template para a landing page de parcerias do Programa "Amigo do Servidor".

Conteúdo criado:
- `index.html` — página única com hero, benefícios, passo a passo, formulário, FAQ e rodapé.
- `css/styles.css` — estilos responsivos (paleta Gov‑Tech).
- `js/script.js` — validação do formulário, máscaras, envio para endpoint configurável e fallback por `mailto:`, botão flutuante do WhatsApp.
- `assets/logo-placeholder.svg` — logomarca placeholder.

Como configurar o envio para 1Doc / e-mail
1. Abra `js/script.js` e ajuste `CONFIG.endpoint` para o endpoint que receberá POST JSON. O body inclui `subject`, `tags` e `data` (empresa, cnpj, ramo, benefício, responsável, whatsapp).
2. Se não houver backend disponível, o script usa `CONFIG.email` como fallback via `mailto:` (abrirá o cliente de e-mail do usuário).
3. Neste repositório há um exemplo de backend em `server/` que salva as submissões automaticamente em um arquivo Excel (`server/data/submissions.xlsx`).
   - Instale dependências e inicie:
```bash
cd server
npm install
npm start
```
4. Endpoint: `POST /api/submit` (o body pode conter `data: { company, cnpj, segment, benefit, contact, whatsapp }`).
   - O arquivo Excel será criado automaticamente na primeira submissão e conterá colunas: `Timestamp, Empresa, CNPJ, Ramo, Proposta, Responsável, WhatsApp, WhatsApp Mensagem, WhatsApp Aberto`.
   - O frontend envia também a mensagem pré‑preenchida do WhatsApp (campo `whatsapp_message`) e um flag `whatsapp_opened` indicando que o chat foi aberto pelo usuário.
   - Opcional: configure envio por e‑mail do Excel definindo `SMTP_*` e `REPORT_EMAIL` em `server/.env`; o servidor anexará `submissions.xlsx` e enviará para `REPORT_EMAIL` após cada submissão.

Notas de integração rápida (exemplo Node.js / Express):
```js
// POST /api/submit
// receberá JSON { subject, tags, data }
```

Segurança e anti-spam
- O formulário inclui um campo honeypot (`name="website"`) e deve também ter validação backend.
- Para produção, adicionar reCAPTCHA ou outras camadas anti-spam.

Próximos passos sugeridos
- Fornecer o e-mail institucional definitivo e o número do WhatsApp para atualizar `CONFIG`.
- Implementar endpoint serverless para envio automático e integração com 1Doc.
- Criar variações de hero para A/B testing (curta e estendida).
