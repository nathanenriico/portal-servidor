require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const ExcelJS = require('exceljs');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'submissions.xlsx');

if(!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

async function appendToExcel(submission){
  const workbook = new ExcelJS.Workbook();
  let worksheet;
  if(fs.existsSync(DATA_FILE)){
    await workbook.xlsx.readFile(DATA_FILE);
    worksheet = workbook.getWorksheet('Submissions') || workbook.addWorksheet('Submissions');
  } else {
    worksheet = workbook.addWorksheet('Submissions');
    worksheet.columns = [
      { header: 'Timestamp', key: 'timestamp', width: 20 },
      { header: 'Empresa', key: 'company', width: 40 },
      { header: 'CNPJ', key: 'cnpj', width: 20 },
      { header: 'Ramo', key: 'segment', width: 20 },
      { header: 'Proposta', key: 'benefit', width: 60 },
      { header: 'Responsável', key: 'contact', width: 30 },
      { header: 'WhatsApp', key: 'whatsapp', width: 20 },
      { header: 'WhatsApp Mensagem', key: 'wa_message', width: 80 },
      { header: 'WhatsApp Aberto', key: 'wa_opened', width: 15 }
    ];
  }

  const row = {
    timestamp: new Date().toISOString(),
    company: submission.company,
    cnpj: submission.cnpj,
    segment: submission.segment,
    benefit: submission.benefit,
    contact: submission.contact,
    whatsapp: submission.whatsapp,
    wa_message: submission.whatsapp_message || '',
    wa_opened: submission.whatsapp_opened ? 'SIM' : 'NAO'
  };

  worksheet.addRow(row);
  await workbook.xlsx.writeFile(DATA_FILE);
  return true;
}

app.get('/', (req, res) => res.send('Amigo do Servidor - submissions'));

app.post('/api/submit', async (req, res) => {
  try {
    const { company, cnpj, segment, benefit, contact, whatsapp } = req.body.data || req.body;
    if(!company || !cnpj || !segment || !benefit || !contact || !whatsapp) {
      return res.status(400).json({ ok: false, error: 'missing_fields' });
    }

    await appendToExcel({ company, cnpj, segment, benefit, contact, whatsapp });

    // If SMTP and REPORT_EMAIL are configured, send the Excel file as attachment to REPORT_EMAIL (e.g., Gmail)
    const smtpHost = process.env.SMTP_HOST;
    const reportEmail = process.env.REPORT_EMAIL;
    if(reportEmail && smtpHost){
      try{
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || '587', 10),
          secure: (process.env.SMTP_SECURE === 'true'),
          auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
        });

        await transporter.sendMail({
          from: process.env.SMTP_USER || `no-reply@${req.hostname}`,
          to: reportEmail,
          subject: `Relatório de submissões — Amigo do Servidor (${new Date().toLocaleString()})`,
          text: 'Segue em anexo o arquivo de submissões (submissions.xlsx).',
          attachments: [ { filename: 'submissions.xlsx', path: DATA_FILE } ]
        });
        console.log('Report emailed to', reportEmail);
      }catch(emailErr){
        console.error('Failed to send report email', emailErr);
      }
    } else {
      if(!reportEmail) console.log('REPORT_EMAIL not set — skipping report email');
      if(!smtpHost) console.log('SMTP_HOST not set — skipping report email');
    }

    res.json({ ok: true });
  } catch (err) {
    console.error('Failed to save submission', err);
    res.status(500).json({ ok: false, error: 'save_failed', detail: err.message });
  }
});

app.listen(PORT, ()=>console.log(`Server listening on http://localhost:${PORT}`));
