function calculateBudget() {
    const clientName = document.getElementById('clientName').value;
    const clientPhoneDisplay = document.getElementById('clientPhone').value;
    const motoModel = document.getElementById('motoModel').value;
    const motoPrice = parseFloat(document.getElementById('motoPrice').value);
    const downPayment = parseFloat(document.getElementById('downPayment').value) || 0;
    const installments = parseInt(document.getElementById('installments').value);
    const interestRate = parseFloat(document.getElementById('interestRate').value) || 0;

    if (!clientName || !motoModel || isNaN(motoPrice)) {
        alert("Por favor, preencha os campos obrigatórios.");
        return;
    }

    const loanAmount = motoPrice - downPayment;
    let monthlyPayment = 0;
    let totalAmount = 0;

    if (interestRate > 0) {
        const i = interestRate / 100;
        monthlyPayment = loanAmount * (i * Math.pow(1 + i, installments)) / (Math.pow(1 + i, installments) - 1);
    } else {
        monthlyPayment = loanAmount / installments;
    }
    
    totalAmount = (monthlyPayment * installments) + downPayment;

    const fmt = (val) => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    const resultArea = document.getElementById('resultArea');
    const budgetContent = document.getElementById('budgetContent');
    
    const now = new Date();
    const dateStr = now.toLocaleDateString('pt-BR');

    const contentHTML = `
        <div class="budget-header" style="text-align: center; margin-bottom: 20px; display: none;">
            <img src="aaaxxxx.png" style="max-width: 100px;">
            <h3>Orçamento Motocred</h3>
        </div>
        <div class="budget-item">
            <span>Cliente:</span>
            <span>${clientName}</span>
        </div>
        <div class="budget-item">
            <span>Contato:</span>
            <span>${clientPhoneDisplay || '-'}</span>
        </div>
        <div class="budget-item">
            <span>Data:</span>
            <span>${dateStr}</span>
        </div>
        <div class="budget-item">
            <span>Modelo:</span>
            <span>${motoModel}</span>
        </div>
        <div class="budget-item">
            <span>Valor da Moto:</span>
            <span>${fmt(motoPrice)}</span>
        </div>
        <div class="budget-item">
            <span>Entrada:</span>
            <span>${fmt(downPayment)}</span>
        </div>
        <div class="budget-item">
            <span>Financiamento:</span>
            <span>${installments}x de ${fmt(monthlyPayment)}</span>
        </div>
        <div class="budget-item budget-total">
            <span>Total Final:</span>
            <span>${fmt(totalAmount)}</span>
        </div>
        <p style="margin-top: 20px; font-size: 0.8rem; color: #7f8c8d; text-align: center;">
            *Simulação sujeita a análise de crédito. Valores estimados.
        </p>
    `;

    budgetContent.innerHTML = contentHTML;
    resultArea.classList.remove('hidden');
    
    resultArea.scrollIntoView({ behavior: 'smooth' });

    saveHistory({
        clientName,
        clientPhoneDisplay,
        motoModel,
        motoPrice,
        downPayment,
        installments,
        interestRate,
        monthlyPayment,
        totalAmount,
        dateStr
    });
    renderHistory();
}

function normalizeBrazilPhone(raw) {
    let d = (raw || '').replace(/\D/g, '');
    if (!d) return null;
    while (d.startsWith('0')) d = d.slice(1);
    if (d.startsWith('55')) {
        if (d.length === 12 || d.length === 13) return d;
        return null;
    }
    if (d.length === 11 || d.length === 10) return '55' + d;
    return null;
}

function setPhoneError(show, message) {
    const el = document.getElementById('phoneError');
    if (!el) return;
    el.textContent = message || 'Número inválido. Verifique DDD e número.';
    el.classList.toggle('hidden', !show);
}

document.addEventListener('DOMContentLoaded', () => {
    const phoneInput = document.getElementById('clientPhone');
    if (phoneInput) {
        phoneInput.addEventListener('input', () => {
            const digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
            let formatted = digits;
            if (digits.length >= 2) {
                formatted = `(${digits.slice(0,2)}) ${digits.slice(2)}`;
            }
            if (digits.length >= 7) {
                const part = digits.length > 6 ? `${digits.slice(2,7)}-${digits.slice(7)}` : digits.slice(2);
                formatted = `(${digits.slice(0,2)}) ${part}`;
            }
            phoneInput.value = formatted;
            setPhoneError(false);
        });
    }
    renderHistory();
});

function getBudgetData() {
    const clientName = document.getElementById('clientName').value;
    const clientPhoneDisplay = document.getElementById('clientPhone').value;
    const motoModel = document.getElementById('motoModel').value;
    const motoPrice = parseFloat(document.getElementById('motoPrice').value);
    const downPayment = parseFloat(document.getElementById('downPayment').value) || 0;
    const installments = parseInt(document.getElementById('installments').value);
    const interestRate = parseFloat(document.getElementById('interestRate').value) || 0;
    if (!clientName || !motoModel || isNaN(motoPrice)) return null;
    const loanAmount = motoPrice - downPayment;
    let monthlyPayment = 0;
    if (interestRate > 0) {
        const i = interestRate / 100;
        monthlyPayment = loanAmount * (i * Math.pow(1 + i, installments)) / (Math.pow(1 + i, installments) - 1);
    } else {
        monthlyPayment = loanAmount / installments;
    }
    const totalAmount = (monthlyPayment * installments) + downPayment;
    const dateStr = new Date().toLocaleDateString('pt-BR');
    return { clientName, clientPhoneDisplay, motoModel, motoPrice, downPayment, installments, interestRate, monthlyPayment, totalAmount, dateStr };
}

function shareWhatsApp() {
    const clientName = document.getElementById('clientName').value;
    const clientPhoneRaw = document.getElementById('clientPhone').value;
    const normalized = normalizeBrazilPhone(clientPhoneRaw);
    const motoModel = document.getElementById('motoModel').value;
    const installments = document.getElementById('installments').value;
    const budgetContent = document.getElementById('budgetContent');
    
    const items = budgetContent.querySelectorAll('.budget-item');
    let text = `*Orçamento Motocred - ${motoModel}*\n\n`;
    
    items.forEach(item => {
        const label = item.children[0].innerText;
        const value = item.children[1].innerText;
        text += `${label} ${value}\n`;
    });
    
    text += `\n*Simulação sujeita a análise de crédito.*`;

    const encodedText = encodeURIComponent(text);
    
    let url = '';
    if (normalized) {
        url = `https://wa.me/${normalized}?text=${encodedText}`;
    } else {
        setPhoneError(true, 'Número inválido. Abrindo WhatsApp sem destinatário.');
        url = `https://wa.me/?text=${encodedText}`;
    }
    
    window.open(url, '_blank');
}

function getPDFTemplate(data, logoSrc) {
    const fmt = (val) => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    return `
        <div style="padding: 24px; font-family: Arial, Helvetica, sans-serif; color: #333; line-height: 1.5;">
            <div style="text-align: center; margin-bottom: 24px;">
                <img src="${logoSrc}" style="width: 160px; margin-bottom: 8px;">
                <h1 style="color: #2d3436; margin: 0; font-size: 22px;">Proposta Comercial - Motocicleta Elétrica</h1>
                <p style="color: #636e72; font-size: 13px;">Motocred | Soluções em Mobilidade Elétrica</p>
            </div>
            <div style="border: 2px solid #00b894; border-radius: 8px; padding: 16px; margin-bottom: 12px;">
                <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span>Cliente:</span><strong>${data.clientName}</strong></div>
                <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span>Contato:</span><strong>${data.clientPhoneDisplay || '-'}</strong></div>
                <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span>Data:</span><strong>${data.dateStr}</strong></div>
                <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span>Modelo:</span><strong>${data.motoModel}</strong></div>
                <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span>Valor da Moto:</span><strong>${fmt(data.motoPrice)}</strong></div>
                <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span>Entrada:</span><strong>${fmt(data.downPayment)}</strong></div>
                <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span>Financiamento:</span><strong>${data.installments}x de ${fmt(data.monthlyPayment)}</strong></div>
                <div style="display:flex;justify-content:space-between;margin-top:10px;padding-top:8px;border-top:1px solid #ddd;"><span>Total Final:</span><strong>${fmt(data.totalAmount)}</strong></div>
            </div>
            <div style="margin-top: 16px; font-size: 12px; color: #555;">
                <p><strong>Transparência:</strong> Valores estimados com base nas informações fornecidas. Sujeito à análise de crédito e disponibilidade.</p>
                <p><strong>Validade:</strong> Esta proposta é válida por 7 dias corridos a partir da data indicada.</p>
                <p><strong>Atendimento ao Cliente:</strong> Entre em contato pelo WhatsApp informado para esclarecimentos.</p>
            </div>
            <div style="margin-top: 24px; display: flex; justify-content: space-between; font-size: 12px; align-items: flex-end;">
                <div>
                    <p style="margin-bottom: 5px;"><strong>Responsável:</strong> Equipe Motocred</p>
                    <p style="margin-bottom: 5px;"><strong>Assinatura do Consultor:</strong></p>
                    <div style="display: inline-block; text-align: center;">
                        <img src="assinatura.jpeg" style="height: 70px; display: block; margin: 0 auto 0 auto;">
                        <div style="border-top: 1px solid #333; width: 200px;"></div>
                        <span style="font-size: 12px;">Marcio Silva Rodrigues</span>
                    </div>
                </div>
                <div style="text-align: right;">
                    <p><strong>Data:</strong> ${new Date().toLocaleDateString('pt-BR')}</p>
                </div>
            </div>
            <div style="margin-top: 10px; text-align: center; font-size: 11px; color: #888;">
                <p>Motocred - Todos os direitos reservados.</p>
            </div>
        </div>
    `;
}

function generatePDF() {
    const data = getBudgetData();
    if (!data) {
        alert('Preencha os dados e calcule o orçamento antes de gerar o PDF.');
        return;
    }
    const element = document.createElement('div');
    const logoSrc = document.getElementById('logo').src;
    
    element.innerHTML = getPDFTemplate(data, logoSrc);
    element.style.position = 'fixed';
    element.style.left = '-9999px';
    document.body.appendChild(element);

    const opt = {
        margin:       10,
        filename:     'orcamento-motocred.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, allowTaint: true, scrollY: 0 },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    try {
        const instance = html2pdf().set(opt).from(element);
        instance.save().then(() => {
            document.body.removeChild(element);
        }).catch(() => {
            document.body.removeChild(element);
            fallbackPrint(data, logoSrc);
        });
    } catch (err) {
        document.body.removeChild(element);
        fallbackPrint(data, logoSrc);
    }
}

function previewPDF() {
    const data = getBudgetData();
    if (!data) {
        alert('Preencha os dados e calcule o orçamento antes de visualizar.');
        return;
    }
    const logoSrc = document.getElementById('logo').src;
    const previewArea = document.getElementById('previewArea');
    previewArea.innerHTML = getPDFTemplate(data, logoSrc);
    
    const modal = document.getElementById('previewModal');
    modal.classList.add('active');
}

function closePreview() {
    const modal = document.getElementById('previewModal');
    modal.classList.remove('active');
}

function downloadFromPreview() {
    closePreview();
    generatePDF();
}

function fallbackPrint(data, logoSrc) {
    const bodyContent = getPDFTemplate(data, logoSrc);
    const html = `
        <html>
        <head>
            <title>Orçamento Motocred</title>
            <meta charset="utf-8">
            <style>
                body { margin: 0; padding: 0; background: white; }
                @media print {
                    @page { margin: 0; }
                    body { margin: 1cm; }
                }
            </style>
        </head>
        <body>
            ${bodyContent}
            <script>
                window.onload = function() {
                    window.print();
                };
            </script>
        </body>
        </html>
    `;
    const w = window.open('', '_blank');
    if (w) {
        w.document.write(html);
        w.document.close();
    } else {
        alert('Não foi possível abrir a janela de impressão. Verifique o bloqueio de pop-ups.');
    }
}

function loadHistory() {
    try {
        const raw = localStorage.getItem('motocred_history');
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}
function saveHistory(entry) {
    const list = loadHistory();
    list.unshift(entry);
    const capped = list.slice(0, 10);
    localStorage.setItem('motocred_history', JSON.stringify(capped));
}
function renderHistory() {
    const list = loadHistory();
    const history = document.getElementById('history');
    const container = document.getElementById('historyList');
    if (!history || !container) return;
    if (!list.length) {
        history.classList.add('hidden');
        return;
    }
    history.classList.remove('hidden');
    container.innerHTML = '';
    list.forEach((item, idx) => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
            <div class="history-details">
                <strong>${item.clientName}</strong>
                <span>${item.motoModel} • ${item.installments}x</span>
                <span>Total: ${item.totalAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} • ${item.dateStr}</span>
            </div>
            <div class="history-actions">
                <button class="btn-secondary" data-action="load" data-idx="${idx}">Carregar</button>
                <button class="btn-whatsapp" data-action="wa" data-idx="${idx}"><i class="fab fa-whatsapp"></i></button>
                <button class="btn-pdf" data-action="pdf" data-idx="${idx}"><i class="fas fa-file-pdf"></i></button>
            </div>
        `;
        container.appendChild(div);
    });
    container.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.getAttribute('data-action');
            const idx = parseInt(btn.getAttribute('data-idx'), 10);
            const item = loadHistory()[idx];
            if (!item) return;
            if (action === 'load') {
                document.getElementById('clientName').value = item.clientName;
                document.getElementById('clientPhone').value = item.clientPhoneDisplay || '';
                document.getElementById('motoModel').value = item.motoModel;
                document.getElementById('motoPrice').value = item.motoPrice;
                document.getElementById('downPayment').value = item.downPayment;
                document.getElementById('installments').value = item.installments;
                document.getElementById('interestRate').value = item.interestRate;
                calculateBudget();
            } else if (action === 'wa') {
                document.getElementById('clientName').value = item.clientName;
                document.getElementById('clientPhone').value = item.clientPhoneDisplay || '';
                document.getElementById('motoModel').value = item.motoModel;
                document.getElementById('motoPrice').value = item.motoPrice;
                document.getElementById('downPayment').value = item.downPayment;
                document.getElementById('installments').value = item.installments;
                document.getElementById('interestRate').value = item.interestRate;
                calculateBudget();
                shareWhatsApp();
            } else if (action === 'pdf') {
                document.getElementById('clientName').value = item.clientName;
                document.getElementById('clientPhone').value = item.clientPhoneDisplay || '';
                document.getElementById('motoModel').value = item.motoModel;
                document.getElementById('motoPrice').value = item.motoPrice;
                document.getElementById('downPayment').value = item.downPayment;
                document.getElementById('installments').value = item.installments;
                document.getElementById('interestRate').value = item.interestRate;
                calculateBudget();
                generatePDF();
            }
        });
    });
}
