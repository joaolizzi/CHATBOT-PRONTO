const express = require('express');
const app = express();

const port = process.env.PORT || 3000;
app.get('/', (req, res) => res.send('ok'));

app.listen(port, '0.0.0.0', () => {
  console.log(`Server listening on 0.0.0.0:${port}`);
});
const qrcode = require('qrcode-terminal');
const { Client } = require('whatsapp-web.js');

const client = new Client();
const userStates = new Map();
const delay = ms => new Promise(res => setTimeout(res, ms));


const botDesativado = new Set();

client.on('qr', qr => qrcode.generate(qr, { small: true }));
client.on('ready', () => console.log('Whats conectado.'));
client.initialize();

client.on('message', async msg => {
    const userId = msg.from;
    const chat = await msg.getChat();
    const state = userStates.get(userId);
    const texto = msg.body.toLowerCase().trim();

   
    if (texto === 'desativar') {
        botDesativado.add(userId);
        await client.sendMessage(userId, '🤖 Chatbot desativado para você. Para ativar novamente, envie "ativar".');
        return;
    }
    if (texto === 'ativar') {
        botDesativado.delete(userId);
        await client.sendMessage(userId, '✅ Chatbot ativado novamente para você.');
        return;
    }

   
    if (botDesativado.has(userId)) return;

    function detectaPalavraChave(texto, palavras) {
        return palavras.some(p => texto.includes(p));
    }

    if (['menu', 'voltar', '9'].includes(texto)) {
        userStates.set(userId, 'menu_principal');
        await sendTypingThenSend(chat, userId,
            `🔙 Voltamos ao menu principal!\n\nEscolha uma das opções:
1 - Quero *trabalhar com a MMG*
2 - Dúvidas sobre *Pagamento*
3 - Dúvidas sobre o *Cartão Ponto*
4 - *Uniformes*
5 - Sacar *Fundo de Garantia*
6 - Acesso ao *Holerite*
7 - Nossos *Endereços*
8 - Fale com um de nossos *Atendentes*`
        );
        return;
    }

    if (detectaPalavraChave(texto, ['uniforme', 'uniformes', 'devolver uniforme', 'solicitar uniforme'])) {
        userStates.set(userId, 'menu_uniformes');
        await sendTypingThenSend(chat, userId, 'Com relação aos uniformes:\n\n1.*Devolução de Uniformes*\n2.*Solicitar Uniformes*\n\n🔁 Para voltar ao menu principal, digite *menu*, *voltar* ou *9*.');
        return;
    }

    
    let opcao = texto;

    if (detectaPalavraChave(texto, ['pagamento', 'salário', 'receber'])) opcao = '2';
    else if (detectaPalavraChave(texto, ['cartão ponto', 'ponto', 'bater ponto'])) opcao = '3';
    else if (detectaPalavraChave(texto, ['trabalhar', 'vaga', 'currículo'])) opcao = '1';
    else if (detectaPalavraChave(texto, ['holerite', 'contracheque', 'salario detalhado'])) opcao = '6';
    else if (detectaPalavraChave(texto, ['fundo de garantia', 'fgts'])) opcao = '5';
    else if (detectaPalavraChave(texto, ['endereço', 'localização', 'onde fica'])) opcao = '7';
    else if (detectaPalavraChave(texto, ['atendente', 'ajuda', 'humano'])) opcao = '8';

   if (!state) {
    const contact = await msg.getContact();
    const name = contact.pushname?.split(" ")[0] || "tudo bem";

    await delay(3000);
    await chat.sendStateTyping();
    await delay(3000);
    await client.sendMessage(userId,
        `Olá, ${name}! Sou o Movvi🤖, Assistente Virtual da *MMG*.
\nEscolha uma das opções:
1 - Quero *trabalhar com a MMG*
2 - Dúvidas sobre *Pagamento*
3 - Dúvidas sobre o *Cartão Ponto*
4 - *Uniformes*
5 - Sacar *Fundo de Garantia*
6 - Acesso ao *Holerite*
7 - Nossos *Endereços*
8 - Fale com um de nossos *Atendentes*`
    );
    userStates.set(userId, 'menu_principal');
    return;
}

    if (state === 'menu_principal') {
        switch (opcao) {
            case '1':
                await sendTypingThenSend(chat, userId, 'Que bom que você está interessado em trabalhar conosco na MMG!');
                await sendTypingThenSend(chat, userId, '1.Acesse: https://site-entrevista.netlify.app/');
                await sendTypingThenSend(chat, userId, '2.Preencha todas as informações solicitadas.');
                await sendTypingThenSend(chat, userId, '3.Assim que preenchida, espere até atendente entrará em contato.');
                await sendTypingThenSend(chat, userId, 'Se precisar de ajuda, fale conosco: https://wa.me/554599654495');
                await client.sendMessage(userId, '\n\n🔁Para voltar ao menu principal, digite *menu*, *voltar* ou *9*.');
                break;
            case '2':
                await sendTypingThenSend(chat, userId, 'Pagamentos são feitos nos dias 10 e 25 de cada mês.');
                await sendTypingThenSend(chat, userId, 'Caso seja final de semana ou feriado, será no próximo dia útil.');
                await sendTypingThenSend(chat, userId, '*1 a 15 do mês*: recebe dia 25.\n*16 a 30/31*: recebe dia 10 do mês seguinte.');
                await sendTypingThenSend(chat, userId, 'Dúvidas? Fale com Financeiro: https://wa.me/554599710029');
                await client.sendMessage(userId, '\n\n🔁Para voltar ao menu principal, digite *menu*, *voltar* ou *9*.');
                break;
            case '3':
                await sendTypingThenSend(chat, userId, 'Dúvidas sobre cartão ponto? Fale com o suporte: https://wa.me/554599655980');
                await client.sendMessage(userId, '\n\n🔁Para voltar ao menu principal, digite *menu*, *voltar* ou *9*.');
                break;
            case '4':
                userStates.set(userId, 'menu_uniformes');
                await sendTypingThenSend(chat, userId, 'Com relação aos uniformes:\n\n1. *Devolução de Uniformes*\n2. *Solicitar Uniformes*\n\n🔁Para voltar ao menu principal, digite *menu*, *voltar* ou *9*.');
                break;
            case '5':
                await sendTypingThenSend(chat, userId, '1.Pegue o *Extrato Analítico* no app da Caixa ou agência.');
                await sendTypingThenSend(chat, userId, '2.Envie para a *Maira*: https://wa.me/554599655980');
                await sendTypingThenSend(chat, userId, '*Importante:* A liberação ocorre 90 dias após o último dia trabalhado.');
                await client.sendMessage(userId, '\n\n🔁Para voltar ao menu principal, digite *menu*, *voltar* ou *9*.');
                break;
            case '6':
                await sendTypingThenSend(chat, userId, 'Acesse:https://mmgcascavel.com.br/MMG/');
                await sendTypingThenSend(chat, userId, 'Login com *código de registro* e senha (4 primeiros dígitos do CPF).');
                await sendTypingThenSend(chat, userId, 'Use datas fechadas: Ex: 01/01/2025 a 15/01/2025 ou 16/01/2025 a 31/01/2025');
                await client.sendMessage(userId, '\n\n🔁Para voltar ao menu principal, digite *menu*, *voltar* ou *9*.');
                break;
            case '7':
                await sendTypingThenSend(chat, userId, 'Cascavel: Rua Elis Regina, 205 - PR');
                await sendTypingThenSend(chat, userId, 'Medianeira: Avenida Brasília, 161 - PR');
                await client.sendMessage(userId, '\n\n🔁Para voltar ao menu principal, digite *menu*, *voltar* ou *9*.');
                break;
            case '8':
                await sendTypingThenSend(chat, userId, 'Fale com um atendente:\nCascavel: https://wa.me/554599654495\nMedianeira: https://wa.me/554598390431');
                await client.sendMessage(userId, '\n\n🔁Para voltar ao menu principal, digite *menu*, *voltar* ou *9*.');
                break;
            default:
                await client.sendMessage(userId, 'Opção inválida. Por favor, escolha um número de 1 a 8.\n\n🔁 Ou digite *menu* para voltar ao início.');
        }
        return;
    }

    if (state === 'menu_uniformes') {
        switch (msg.body) {
            case '1':
                await sendTypingThenSend(chat, userId, 'Se o uniforme for devolvido até quinta-feira, o valor será reembolsado na terça-feira seguinte.\n\nCaso contrário, o reembolso será feito na terça-feira da semana seguinte.');
                await sendTypingThenSend(chat, userId, 'Para devolução, leve o uniforme na unidade mais próxima ou envie para:\nRua Elis Regina, 205 - Cascavel - PR\nAvenida Brasília, 161 - Medianeira - PR');
                await sendTypingThenSend(chat, userId, 'Lembre-se de comunicar nossa equipe:\nhttps://wa.me/554599654495');
                await client.sendMessage(userId, '\n\n🔁 Para voltar ao menu principal, digite *menu*, *voltar* ou *9*.');
                break;
            case '2':
                await sendTypingThenSend(chat, userId, 'Solicite uniformes em um destes whatsapp:\nhttps://wa.me/554598010272\nhttps://wa.me/554599867945');
                await client.sendMessage(userId, '\n\n🔁Para voltar ao menu principal, digite *menu*, *voltar* ou *9*.');
                break;
            default:
                await client.sendMessage(userId, 'Escolha 1 para devolução ou 2 para solicitação.\n\n🔁Ou digite *menu* para voltar.');
        }
        return;
    }
});

async function sendTypingThenSend(chat, userId, mensagem) {
    await chat.sendStateTyping();
    await delay(1500);
    await client.sendMessage(userId, mensagem);
}

