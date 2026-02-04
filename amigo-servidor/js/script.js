const CONFIG = {
  // endpoint/email kept for optional backend; primary submission is via WhatsApp
  endpoint: '/api/submit',
  email: 'contato@exemplo.gov.br',
  // WhatsApp number to receive the submission (international no symbols)
  whatsapp: '5511941716617'
}

function onlyDigits(value){return value.replace(/\D/g,'')}

function maskCNPJ(v){let d=onlyDigits(v);if(d.length>14)d=d.slice(0,14);d=d.replace(/(\d{2})(\d)/,'$1.$2');d=d.replace(/(\d{3})(\d)/,'$1.$2');d=d.replace(/(\d{3})(\d)/,'$1/$2');d=d.replace(/(\d{4})(\d)/,'$1-$2');return d}

function validateCNPJ(cnpj){let v=onlyDigits(cnpj);if(v.length!==14)return false;let t=v.slice(0,12);let dv=v.slice(12);function calc(s){let sum=0;let pos= s.length-7;for(let i=s.length;i>=1;i--){sum+=parseInt(s[s.length-i])*pos;pos--;if(pos<2)pos=9;}let res=sum%11;return res<2?0:11-res}let d1=calc(t);let d2=calc(t+''+d1);return d1==parseInt(dv[0])&&d2==parseInt(dv[1])}

function maskPhone(v){let d=onlyDigits(v);if(d.length>11)d=d.slice(0,11);if(d.length<=2)return '('+d; if(d.length<=6)return '('+d.slice(0,2)+') '+d.slice(2); if(d.length<=10)return '('+d.slice(0,2)+') '+d.slice(2,6)+'-'+d.slice(6); return '('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7)}

document.addEventListener('DOMContentLoaded',()=>{
  const form=document.getElementById('adhesionForm');
  const cnpjInput=document.getElementById('cnpj');
  const phoneInput=document.getElementById('whatsapp');
  const msgBox=document.getElementById('formMessage');
  const whatsappBtn=document.getElementById('whatsappFloat');

  cnpjInput.addEventListener('input',e=>{e.target.value=maskCNPJ(e.target.value)});
  phoneInput.addEventListener('input',e=>{e.target.value=maskPhone(e.target.value)});

  whatsappBtn.addEventListener('click',e=>{
    e.preventDefault();const company=document.getElementById('company').value||'';const text=encodeURIComponent(`Olá — tenho interesse em me tornar parceiro do Programa Amigo do Servidor. Empresa: ${company}`);const phone=CONFIG.whatsapp.replace(/[^\d]/g,'');const url=`https://wa.me/${phone}?text=${text}`;window.open(url,'_blank')
  });

  form.addEventListener('submit',(e)=>{
    e.preventDefault();
    msgBox.textContent='';
    const honeypot=document.getElementById('honeypot').value;
    if(honeypot){msgBox.textContent='Erro ao enviar.';return}
    const data={
      company:form.company.value.trim(),
      cnpj:form.cnpj.value.trim(),
      segment:form.segment.value,
      benefit:form.benefit.value.trim(),
      contact:form.contact.value.trim(),
      whatsapp:form.whatsapp.value.trim()
    }
    if(!data.company||!data.cnpj||!data.segment||!data.benefit||!data.contact||!data.whatsapp){msgBox.textContent='Preenchimento obrigatório.';return}
    if(!validateCNPJ(data.cnpj)){msgBox.textContent='CNPJ inválido. Verifique os dígitos.';return}

    // Build WhatsApp message and open immediately for user to send
    const lines=[
      `Nova Adesão - Amigo do Servidor`,
      `Empresa: ${data.company}`,
      `CNPJ: ${data.cnpj}`,
      `Ramo: ${data.segment}`,
      `Proposta: ${data.benefit}`,
      `Responsável: ${data.contact}`,
      `WhatsApp (contato): ${data.whatsapp}`
    ];
    const text=encodeURIComponent(lines.join('\n'));
    const phone=CONFIG.whatsapp.replace(/[^\d]/g,'');
    const url=`https://wa.me/${phone}?text=${text}`;

    msgBox.textContent='Abrindo WhatsApp... confirme o envio no aplicativo.';
    window.open(url,'_blank');

    // Fire-and-forget: also try to save to backend Excel if available
    // include the composed message and a flag that whatsapp was opened
    data.whatsapp_message = lines.join('\n');
    data.whatsapp_opened = true;

    fetch(CONFIG.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data })
    }).then(res=>{
      if(res.ok){
        console.log('Saved to backend');
      } else {
        console.warn('Backend save failed');
      }
    }).catch(err=>{
      console.warn('Backend not available',err);
    });

    setTimeout(()=>form.reset(),1000);
  });
});
