// --- CONSTANTES E VARIÁVEIS GLOBAIS ---
const SALDO_INICIAL = 100.00;
const MAX_JOGADORES_RANKING = 5;
const MAX_HISTORICO = 10;
let saldo = SALDO_INICIAL;
let nomeJogador = "Convidado";
let isApostando = false;
let historico = [];
let temaAtual = 'ciano';

// CORES E ODDS DA ROLETA (ATUALIZADAS COM AZUL 6X E BRANCO 10X)
const CORES_ROLETA = [
    { cor: "vermelho", odds: 2.0, centro: 12.85 },
    { cor: "preto", odds: 2.0, centro: 38.55 },
    { cor: "vermelho", odds: 2.0, centro: 64.25 },
    { cor: "preto", odds: 2.0, centro: 89.95 },
    { cor: "vermelho", odds: 2.0, centro: 115.65 },
    { cor: "preto", odds: 2.0, centro: 141.35 },
    { cor: "azul", odds: 6.0, centro: 167.05 },
    { cor: "preto", odds: 2.0, centro: 192.75 },
    { cor: "vermelho", odds: 2.0, centro: 218.45 },
    { cor: "preto", odds: 2.0, centro: 244.15 },
    { cor: "vermelho", odds: 2.0, centro: 269.85 },
    { cor: "preto", odds: 2.0, centro: 295.55 },
    { cor: "vermelho", odds: 2.0, centro: 321.25 },
    { cor: "branco", odds: 10.0, centro: 346.95 }
];

// --- REFERÊNCIAS AO DOM (EXISTENTES) ---
const saldoDisplay = document.getElementById('saldo');
const nomeJogadorDisplay = document.getElementById('nomeJogador');
const mensagemDisplay = document.getElementById('mensagem');
const resultadoBox = document.getElementById('resultado-box');

// Animações - existentes
const moedaContainer = document.getElementById('moedaContainer');
const moedaElement = document.getElementById('moeda');
const dadoContainer = document.getElementById('dadoContainer');
const dadoElement = document.getElementById('dado');
const dadoResultadoDisplay = document.getElementById('dadoResultado');
const roletaContainer = document.getElementById('roletaContainer');
const roletaDisco = document.getElementById('roletaDivisoes');
const roletaPonteiro = document.getElementById('roletaPonteiro');
const minaContainer = document.getElementById('minaContainer');

// Painéis
const rankingList = document.getElementById('rankingList');
const historicoList = document.getElementById('historicoList');

// Sons (mantidos para outros jogos)
const somVitoria = document.getElementById('somVitoria');
const somDerrota = document.getElementById('somDerrota');

// Elementos de aposta existentes
const valorApostaMoedaInput = document.getElementById('valorApostaMoeda');
const palpiteMoedaSelect = document.getElementById('palpiteMoeda');
const btnApostarMoeda = document.getElementById('btnApostarMoeda');

const valorApostaDadoInput = document.getElementById('valorApostaDado');
const palpiteDadoSelect = document.getElementById('palpiteDado');
const btnApostarDado = document.getElementById('btnApostarDado');
const oddsDisplay = document.getElementById('oddsDisplay');

const valorApostaRoletaInput = document.getElementById('valorApostaRoleta');
const palpiteRoletaSelect = document.getElementById('palpiteRoleta');
const btnApostarRoleta = document.getElementById('btnApostarRoleta');
const oddsDisplayRoleta = document.getElementById('oddsDisplayRoleta');

// Mina (existente)
const tabuleiroMina = document.getElementById('tabuleiroMina');
const valorApostaMina = document.getElementById('valorApostaMina');
const numMinasInput = document.getElementById('numMinas');
const btnIniciarMina = document.getElementById('btnIniciarMina');
const minaStatusBox = document.querySelector('.mina-status-box');
const proxMultiplicadorDisplay = document.getElementById('proxMultiplicador');
const ganhoAtualDisplay = document.getElementById('ganhoAtual');
const btnCashout = document.getElementById('btnCashout');

// Modal e botões
const modalNome = document.getElementById('modalNome');
const inputNome = document.getElementById('inputNome');
const btnSalvarNome = document.getElementById('btnSalvarNome');
const btnRecarregar = document.getElementById('btnRecarregar');
const btnSair = document.getElementById('btnSair');

// Seletor de tema
const seletorTema = document.getElementById('seletorTema');
const nomeArea = document.querySelector('.nome-container');

// --- ELEMENTOS DO CRASH (NOVO) ---
const crashContainer = document.getElementById('crashContainer');
const crashRocket = document.getElementById('crashRocket');
const crashMultiplierDisplay = document.getElementById('crashMultiplier');
const crashStatusDisplay = document.getElementById('crashStatus');

const valorApostaCrashInput = document.getElementById('valorApostaCrash');
const autoStopCrashInput = document.getElementById('autoStopCrash');
const btnStartCrash = document.getElementById('btnStartCrash');
const btnCashoutCrash = document.getElementById('btnCashoutCrash');

// --- VARIÁVEIS DO JOGO MINA (existentes) ---
let minasAtivas = [];
let minasRestantes;
let cellsReveladas = 0;
let minaEmAndamento = false;
let apostaAtualMina = 0;
let ganhoAtualMina = 0;
const TAMANHO_GRID = 25; // 5x5

// --- ESTADO DO CRASH ---
let crashEmAndamento = false;
let crashBet = 0;
let crashCurrent = 1.0;
let crashTarget = 1.0;
let crashInterval = null;
let crashStartTime = 0;
let crashAutoStop = 0.0;
let crashHasCashed = false;

// --- FUNÇÕES DE PERSISTÊNCIA E UTILIDADE ---
function carregarRanking() {
    const rankingSalvo = localStorage.getItem('simuladorRanking');
    return rankingSalvo ? JSON.parse(rankingSalvo) : [];
}
function salvarRanking(ranking) {
    localStorage.setItem('simuladorRanking', JSON.stringify(ranking));
}
function carregarDados() {
    const nomeSalvo = localStorage.getItem('simuladorNome');
    if (nomeSalvo) { nomeJogador = nomeSalvo; }

    const senhaSalva = localStorage.getItem('simuladorSenha_' + nomeJogador);

    if (nomeJogador === "Convidado" || !senhaSalva) {
        modalNome.style.display = 'flex';
    } else {
        modalNome.style.display = 'none';

        const saldoSalvo = localStorage.getItem('simuladorSaldo_' + nomeJogador);
        if (saldoSalvo !== null) {
            saldo = parseFloat(saldoSalvo);
        } else { saldo = SALDO_INICIAL; }

        const historicoSalvo = localStorage.getItem('simuladorHistorico_' + nomeJogador);
        if (historicoSalvo) { historico = JSON.parse(historicoSalvo); }

        nomeJogadorDisplay.textContent = nomeJogador;
        atualizarSaldoDisplay();
        exibirHistorico();
        atualizarRanking(nomeJogador, saldo);

        const temaSalvo = localStorage.getItem('simuladorTema_' + nomeJogador);
        if (temaSalvo) {
            aplicarTema(temaSalvo);
            seletorTema.value = temaSalvo;
        } else {
            aplicarTema('ciano');
            seletorTema.value = 'ciano';
        }
    }
}
function salvarDados() {
    localStorage.setItem('simuladorSaldo_' + nomeJogador, saldo.toFixed(2));
    atualizarRanking(nomeJogador, saldo);
    localStorage.setItem('simuladorHistorico_' + nomeJogador, JSON.stringify(historico));
    localStorage.setItem('simuladorTema_' + nomeJogador, temaAtual);
}
function atualizarRanking(nome, saldoAtual) {
    let ranking = carregarRanking();
    ranking = ranking.filter(p => p.nome !== nome);
    ranking.push({ nome: nome, saldo: saldoAtual });
    ranking.sort((a,b) => b.saldo - a.saldo);
    ranking = ranking.slice(0, MAX_JOGADORES_RANKING);
    salvarRanking(ranking);
    exibirRanking(ranking);
}
function exibirRanking(ranking) {
    rankingList.innerHTML = '';
    let jogadorAtualEncontrado = ranking.some(p => p.nome === nomeJogador);
    let rankingFinal = ranking;
    if (!jogadorAtualEncontrado && nomeJogador !== "Convidado") {
        rankingFinal = [...ranking, { nome: nomeJogador, saldo: saldo }];
        rankingFinal.sort((a,b) => b.saldo - a.saldo);
        rankingFinal = rankingFinal.slice(0, MAX_JOGADORES_RANKING + 1);
    }
    rankingFinal.forEach((player, index) => {
        const item = document.createElement('div');
        item.classList.add('ranking-item');
        let rankClass = player.nome === nomeJogador ? ` style="color: var(--cor-derrota); font-weight: bold;"` : '';
        item.innerHTML = `
            <span${rankClass}>${index + 1}. ${player.nome}</span>
            <span${rankClass}>R$ ${player.saldo.toFixed(2)}</span>
        `;
        rankingList.appendChild(item);
    });
}
function registrarHistorico(jogo, palpite, resultado, ganho, apostaInicial) {
    const data = new Date();
    const hora = data.toTimeString().split(' ')[0].substring(0,5);
    const novoItem = {
        hora: hora,
        jogo: jogo,
        palpite: palpite,
        resultado: resultado,
        ganho: ganho,
        apostaInicial: apostaInicial
    };
    historico.unshift(novoItem);
    if (historico.length > MAX_HISTORICO) historico.pop();
    exibirHistorico();
}
function exibirHistorico() {
    historicoList.innerHTML = '';
    historico.forEach(item => {
        const div = document.createElement('div');
        div.classList.add('historico-item');
        const isJackpot = (item.jogo === 'Roleta' && item.apostaInicial > 0 && item.ganho / item.apostaInicial >= 9.0) ||
                          (item.jogo === 'Mina' && item.apostaInicial > 0 && item.ganho / item.apostaInicial > 5.0) ||
                          (item.jogo === 'Crash' && item.apostaInicial > 0 && item.ganho / item.apostaInicial >= 10.0);
        if (isJackpot) div.classList.add('jackpot');
        else if (item.ganho > 0) div.classList.add('ganho');
        else div.classList.add('perda');
        const resultadoDisplay = item.ganho >= 0 ? `+${item.ganho.toFixed(2)}` : `${item.ganho.toFixed(2)}`;
        div.innerHTML = `
            <span>${item.hora}</span>
            <span>${item.jogo}</span>
            <span>${item.palpite}</span>
            <span>${resultadoDisplay}</span>
        `;
        historicoList.appendChild(div);
    });
}
function tocarSom(audioElement) {
    if (!audioElement) return;
    audioElement.currentTime = 0;
    audioElement.play().catch(e => { console.warn("Autoplay de áudio bloqueado."); });
}
function atualizarSaldoDisplay() {
    saldoDisplay.textContent = `R$ ${saldo.toFixed(2)}`;
    const style = getComputedStyle(document.body);
    const corVitoria = style.getPropertyValue('--cor-vitoria');
    const corDerrota = style.getPropertyValue('--cor-derrota');
    const corSecundaria = style.getPropertyValue('--cor-secundaria');
    if (saldo > SALDO_INICIAL) {
        saldoDisplay.style.color = corVitoria;
    } else if (saldo < SALDO_INICIAL) {
        saldoDisplay.style.color = corDerrota;
    } else {
        saldoDisplay.style.color = corSecundaria;
    }
}
function formatarMoeda(valor) {
    return `R$ ${valor.toFixed(2).replace('.', ',')}`;
}
function mostrarResultado(classe, texto) {
    resultadoBox.className = 'resultado ' + classe;
    mensagemDisplay.textContent = texto;
}
function validarAposta(inputElement) {
    let valorAposta = parseFloat(inputElement.value);
    if (isNaN(valorAposta) || valorAposta <= 0) {
        inputElement.value = (valorAposta < 0) ? 1 : 10;
        mostrarResultado("alerta", "ERRO: O valor da aposta deve ser positivo.");
        return null;
    }
    valorAposta = parseFloat(valorAposta.toFixed(2));
    inputElement.value = valorAposta.toFixed(2);
    if (valorAposta > saldo) {
        valorAposta = saldo;
        inputElement.value = valorAposta.toFixed(2);
        mostrarResultado("alerta", `APOSTA MÁXIMA: Valor ajustado para o seu saldo total: R$ ${saldo.toFixed(2)}`);
    }
    if (valorAposta === 0 && saldo === 0) {
        mostrarResultado("derrota", "SALDO INSUFICIENTE. Recarregue seus créditos.");
        return null;
    }
    return valorAposta;
}
function aplicarTema(novoTema) {
    document.body.classList.remove('tema-magenta', 'tema-gold');
    if (novoTema !== 'ciano') {
        document.body.classList.add(`tema-${novoTema}`);
    }
    temaAtual = novoTema;
    atualizarSaldoDisplay();
    salvarDados();
}

// --- JOGO MINA LÓGICA (NOVO) ---
function calcularMultiplicador(minas, reveladas) {
    const seguro = TAMANHO_GRID - minas;
    if (reveladas === 0) return 1.0;
    let oddsAcumuladas = 1.0;
    let proximaProbabilidade = seguro / (TAMANHO_GRID - minas);
    for (let i = 0; i < reveladas; i++) {
        oddsAcumuladas *= (seguro - i) / (TAMANHO_GRID - i);
    }
    const multiplicadorTotal = 1.0 / oddsAcumuladas;
    return multiplicadorTotal;
}
function resetarMina() {
    minasAtivas = [];
    minasRestantes = 0;
    cellsReveladas = 0;
    minaEmAndamento = false;
    apostaAtualMina = 0;
    ganhoAtualMina = 0;
    btnIniciarMina.textContent = 'INICIAR JOGO';
    btnIniciarMina.disabled = false;
    btnCashout.disabled = true;
    minaStatusBox.classList.add('hidden');
    tabuleiroMina.innerHTML = '';
    tabuleiroMina.classList.add('hidden');
    mostrarResultado("alerta", 'Escolha a aposta e número de minas.');
}
function iniciarMina() {
    if (isApostando) return;
    apostaAtualMina = parseFloat(valorApostaMina.value);
    minasRestantes = parseInt(numMinasInput.value);
    if (!validarAposta(valorApostaMina)) return;
    if (minasRestantes < 1 || minasRestantes > TAMANHO_GRID - 1) {
        mostrarResultado("alerta", "O número de minas deve ser entre 1 e 24.");
        return;
    }
    isApostando = true;
    minaEmAndamento = true;
    saldo -= apostaAtualMina;
    atualizarSaldoDisplay();
    ganhoAtualMina = 0;
    cellsReveladas = 0;
    minasAtivas = new Array(TAMANHO_GRID).fill(false);
    let posicoes = Array.from({ length: TAMANHO_GRID }, (_, i) => i);
    for (let i = 0; i < minasRestantes; i++) {
        const randomIndex = Math.floor(Math.random() * posicoes.length);
        const minaIndex = posicoes.splice(randomIndex, 1)[0];
        minasAtivas[minaIndex] = true;
    }
    tabuleiroMina.innerHTML = '';
    tabuleiroMina.classList.remove('hidden');
    for (let i = 0; i < TAMANHO_GRID; i++) {
        const cell = document.createElement('div');
        cell.className = 'mina-celula';
        cell.dataset.index = i;
        cell.addEventListener('click', handleCellClick);
        tabuleiroMina.appendChild(cell);
    }
    btnIniciarMina.textContent = 'JOGO EM ANDAMENTO';
    btnIniciarMina.disabled = true;
    minaStatusBox.classList.remove('hidden');
    proxMultiplicadorDisplay.textContent = `x${calcularMultiplicador(minasRestantes, cellsReveladas + 1).toFixed(2)}`;
    ganhoAtualDisplay.textContent = formatarMoeda(apostaAtualMina);
    mostrarResultado("loading", `Clique em uma célula! Minas: ${minasRestantes}.`);
    btnCashout.disabled = true;
    isApostando = false;
}
function handleCellClick(event) {
    if (!minaEmAndamento || isApostando) return;
    const cell = event.target;
    if (cell.classList.contains('revelada')) return;
    isApostando = true;
    const index = parseInt(cell.dataset.index);
    const isMine = minasAtivas[index];
    if (isMine) {
        cell.classList.add('revelada', 'mine');
        cell.innerHTML = '<i class="fas fa-bomb"></i>';
        tocarSom(somDerrota);
        finalizarMina(false);
    } else {
        cell.classList.add('revelada', 'safe');
        cell.innerHTML = '<i class="fas fa-gem"></i>';
        cellsReveladas++;
        const novoMultiplicador = calcularMultiplicador(minasRestantes, cellsReveladas);
        ganhoAtualMina = apostaAtualMina * novoMultiplicador;
        ganhoAtualDisplay.textContent = formatarMoeda(ganhoAtualMina);
        const proxMultiplicador = calcularMultiplicador(minasRestantes, cellsReveladas + 1);
        proxMultiplicadorDisplay.textContent = `x${proxMultiplicador.toFixed(2)}`;
        mostrarResultado("vitoria", `Safe! ${cellsReveladas} diamantes. Saia agora por ${formatarMoeda(ganhoAtualMina)}.`);
        btnCashout.disabled = false;
        tocarSom(somVitoria);
        if (cellsReveladas === (TAMANHO_GRID - minasRestantes)) {
            finalizarMina(true, false);
        }
    }
    isApostando = false;
}
function cashoutMina() {
    if (!minaEmAndamento || ganhoAtualMina <= apostaAtualMina) return;
    finalizarMina(true, true);
}
function finalizarMina(isWin, isCashout = false) {
    minaEmAndamento = false;
    isApostando = false;
    const ganhoLiquido = isWin ? (ganhoAtualMina - apostaAtualMina) : -apostaAtualMina;
    const apostaTotal = apostaAtualMina;
    if (isWin) {
        saldo += ganhoAtualMina;
        if (!isCashout) {
            mostrarResultado("vitoria", `Vitória Máxima! Você ganhou ${formatarMoeda(ganhoAtualMina)}!`);
        } else {
            mostrarResultado("vitoria", `Cashout! Você retirou ${formatarMoeda(ganhoAtualMina)} (${(ganhoAtualMina / apostaTotal).toFixed(2)}x).`);
        }
    } else {
        mostrarResultado("derrota", `BOOM! Você acertou uma mina. Perda: ${formatarMoeda(apostaTotal)}.`);
        const cells = tabuleiroMina.querySelectorAll('.mina-celula');
        cells.forEach((cell, index) => {
             if (minasAtivas[index] && !cell.classList.contains('revelada')) {
                 cell.classList.add('revelada', 'mine');
                 cell.innerHTML = '<i class="fas fa-bomb"></i>';
             }
        });
    }
    const palpiteHistorico = `${apostaTotal.toFixed(2)} / ${minasRestantes} minas`;
    const resultadoHistorico = isWin ? `${(ganhoAtualMina / apostaTotal).toFixed(2)}x` : 'Mina!';
    registrarHistorico('Mina', palpiteHistorico, resultadoHistorico, ganhoLiquido, apostaTotal);
    atualizarSaldoDisplay();
    btnIniciarMina.textContent = 'JOGAR NOVAMENTE';
    btnIniciarMina.disabled = false;
    btnCashout.disabled = true;
    minaStatusBox.classList.add('hidden');
    tabuleiroMina.classList.add('hidden');
    salvarDados();
}

// --- LÓGICA DA ROLETA / MOEDA / DADO (CONTINUAÇÃO) ---
function alternarJogo(jogo) {
    document.querySelectorAll('.conteudo-jogo').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.menu-btn').forEach(el => el.classList.remove('active'));

    const containerParaMostrar = document.getElementById(`conteudo${jogo.charAt(0).toUpperCase() + jogo.slice(1)}`);
    if (containerParaMostrar) {
        containerParaMostrar.style.display = 'block';
    } else {
        if (jogo === 'mina') {
            document.getElementById('conteudoMina').style.display = 'block';
        } else if (jogo === 'crash') {
            document.getElementById('conteudoCrash').style.display = 'block';
        } else {
             mostrarResultado("alerta", `Jogo ${jogo.toUpperCase()} indisponível (EM DESENVOLVIMENTO).`);
             return;
        }
    }

    const botaoMenu = document.querySelector(`.menu-btn[data-jogo="${jogo}"]`);
    if (botaoMenu) botaoMenu.classList.add('active');

    // Gerenciamento dos containers de animação
    moedaContainer.style.display = (jogo === 'moeda') ? 'flex' : 'none';
    dadoContainer.style.display = (jogo === 'dado') ? 'flex' : 'none';
    roletaContainer.style.display = (jogo === 'roleta') ? 'flex' : 'none';
    minaContainer.style.display = (jogo === 'mina') ? 'flex' : 'none';
    crashContainer.style.display = (jogo === 'crash') ? 'flex' : 'none';

    // Reseta visuais de animação dos outros jogos
    moedaElement.classList.remove('mostrar-cara', 'mostrar-coroa', 'girando');
    dadoElement.classList.remove('dado-girando');
    dadoResultadoDisplay.textContent = '?';
    roletaDisco.style.transition = 'none';
    roletaDisco.style.transform = `rotate(-12.85deg)`;

    if (jogo !== 'mina' && minaEmAndamento) resetarMina();
    if (jogo !== 'crash' && crashEmAndamento) resetarCrash();

    mostrarResultado("alerta", `Jogo ${jogo.toUpperCase()} SELECIONADO. Faça sua aposta.`);
    verificarStatusRecarga();
}

function atualizarOddsDado() {
    const selectedOption = palpiteDadoSelect.options[palpiteDadoSelect.selectedIndex];
    const odds = selectedOption.getAttribute('data-odd');
    oddsDisplay.textContent = `x${odds}`;
}
function atualizarOddsRoleta() {
    const selectedOption = palpiteRoletaSelect.options[palpiteRoletaSelect.selectedIndex];
    const odds = selectedOption.getAttribute('data-odd');
    oddsDisplayRoleta.textContent = `x${odds}`;
}

async function realizarApostaMoeda() {
    if (isApostando) return;
    const valorAposta = validarAposta(valorApostaMoedaInput);
    if (valorAposta === null) return;
    const palpite = palpiteMoedaSelect.value;
    const odds = 2.0;
    isApostando = true; btnApostarMoeda.disabled = true;
    mostrarResultado("loading", "TRANSMITINDO DADOS... AGUARDE RESULTADO.");
    saldo -= valorAposta;
    atualizarSaldoDisplay();
    moedaElement.classList.remove('mostrar-cara', 'mostrar-coroa');
    moedaElement.classList.add('girando');
    await new Promise(resolve => setTimeout(resolve, 3000));
    moedaElement.classList.remove('girando');
    const sorteio = Math.random();
    const resultado = sorteio < 0.5 ? 'cara' : 'coroa';
    if (resultado === 'cara') moedaElement.classList.add('mostrar-cara');
    else moedaElement.classList.add('mostrar-coroa');
    await new Promise(resolve => setTimeout(resolve, 500));
    let mensagem; let classeResultado; let ganhoPerda;
    if (palpite === resultado) {
        ganhoPerda = valorAposta * odds;
        saldo += ganhoPerda;
        const ganhoLiquido = valorAposta * (odds - 1);
        mensagem = `SUCESSO! Moeda: ${resultado.toUpperCase()}. Ganho: R$ ${ganhoLiquido.toFixed(2)}!`;
        classeResultado = "vitoria";
        tocarSom(somVitoria);
        registrarHistorico("Moeda", palpite.toUpperCase(), resultado.toUpperCase(), ganhoLiquido, valorAposta);
    } else {
        ganhoPerda = -valorAposta;
        mensagem = `FALHA! Moeda: ${resultado.toUpperCase()}. Perda: R$ ${valorAposta.toFixed(2)}.`;
        classeResultado = "derrota";
        tocarSom(somDerrota);
        registrarHistorico("Moeda", palpite.toUpperCase(), resultado.toUpperCase(), ganhoPerda, valorAposta);
    }
    verificarStatusRecarga();
    atualizarSaldoDisplay();
    mostrarResultado(classeResultado, mensagem);
    salvarDados();
    isApostando = false; btnApostarMoeda.disabled = false;
}
async function realizarApostaDado() {
  if (isApostando) return;
  const valorAposta = validarAposta(valorApostaDadoInput);
  if (valorAposta === null) return;

  const palpite = palpiteDadoSelect.value;
  const odds = parseFloat(palpiteDadoSelect.options[palpiteDadoSelect.selectedIndex].getAttribute('data-odd'));

  isApostando = true;
  btnApostarDado.disabled = true;
  mostrarResultado("loading", "🎲 Girando dado 3D...");

  saldo -= valorAposta;
  atualizarSaldoDisplay();

  // Sorteia o resultado ANTES do giro
  const resultado = Math.floor(Math.random() * 6) + 1;

  // Mapeamento CORRETO das rotações (ajuste: 2 e 5 trocados para corrigir orientação)
  // front=1, bottom=2, right=3, left=4, top=5, back=6
  const rotacoes = {
    1: [0, 0],        // Frente
    2: [90, 0],       // Baixo (ajustado)
    3: [0, -90],      // Direita
    4: [0, 90],       // Esquerda
    5: [-90, 0],      // Cima (ajustado)
    6: [0, 180]       // Trás
  };

  // Gera múltiplas voltas aleatórias (mantém resultado final correto)
  const extraVoltasX = 360 * (2 + Math.floor(Math.random() * 2));
  const extraVoltasY = 360 * (2 + Math.floor(Math.random() * 2));
  const finalX = extraVoltasX + rotacoes[resultado][0];
  const finalY = extraVoltasY + rotacoes[resultado][1];

  // Aplica rotação suave e prolongada (mais tempo de giro)
  dadoElement.style.transition = "transform 4.5s cubic-bezier(0.25, 0.9, 0.3, 1)";
  dadoElement.style.transform = `rotateX(${finalX + 1440}deg) rotateY(${finalY + 1440}deg)`;

  // Espera giro terminar (mesmo tempo da transição + margem)
  await new Promise(resolve => setTimeout(resolve, 4600));

  // Efeito de leve quique
  dadoElement.animate([
    { transform: `rotateX(${finalX}deg) rotateY(${finalY}deg) scale(1)` },
    { transform: `rotateX(${finalX}deg) rotateY(${finalY}deg) scale(1.06)` },
    { transform: `rotateX(${finalX}deg) rotateY(${finalY}deg) scale(1)` }
  ], { duration: 400, easing: "ease-out" });

  // === Lógica do jogo ===
  let venceu = false;
  let palpiteDisplay = palpite;

  if (palpite === 'par') {
    venceu = resultado % 2 === 0;
    palpiteDisplay = "PAR";
  } else if (palpite === 'impar') {
    venceu = resultado % 2 !== 0;
    palpiteDisplay = "ÍMPAR";
  } else {
    venceu = parseInt(palpite) === resultado;
    palpiteDisplay = `NÚMERO ${palpite}`;
  }

  let mensagem, classeResultado, ganhoPerda;

  if (venceu) {
    ganhoPerda = valorAposta * odds;
    saldo += ganhoPerda;
    const ganhoLiquido = valorAposta * (odds - 1);
    mensagem = `🎲 Caiu ${resultado}. ${palpiteDisplay} venceu (x${odds}). Ganhou R$ ${ganhoLiquido.toFixed(2)}!`;
    classeResultado = "vitoria";
    tocarSom(somVitoria);
    registrarHistorico("Dado", palpiteDisplay, resultado, ganhoLiquido, valorAposta);
  } else {
    ganhoPerda = -valorAposta;
    mensagem = `🎲 Caiu ${resultado}. ${palpiteDisplay} perdeu.`;
    classeResultado = "derrota";
    tocarSom(somDerrota);
    registrarHistorico("Dado", palpiteDisplay, resultado, ganhoPerda, valorAposta);
  }

  verificarStatusRecarga();
  atualizarSaldoDisplay();
  mostrarResultado(classeResultado, mensagem);
  salvarDados();

  isApostando = false;
  btnApostarDado.disabled = false;
}

function calcularAnguloGiro(indiceResultado) {
    const anguloVencedor = CORES_ROLETA[indiceResultado].centro;
    const voltas = 5;
    const giroBase = voltas * 360;
    const anguloAjustado = anguloVencedor - 1.00;
    const giroNecessario = (360 - anguloAjustado) % 360;
    const giroFinalDisco = giroBase + giroNecessario;
    return giroFinalDisco;
}

async function realizarApostaRoleta() {
    if (isApostando) return;
    const valorAposta = validarAposta(valorApostaRoletaInput);
    if (valorAposta === null) return;
    const palpite = palpiteRoletaSelect.value;
    isApostando = true; btnApostarRoleta.disabled = true;
    mostrarResultado("loading", "RODANDO O DISCO ALPHA... ANÁLISE EM ANDAMENTO.");
    saldo -= valorAposta;
    atualizarSaldoDisplay();
    roletaDisco.style.transition = 'none';
    roletaDisco.style.transform = `rotate(-12.85deg)`;
    roletaDisco.offsetWidth;
    await new Promise(resolve => setTimeout(resolve, 50));
    const indiceResultado = Math.floor(Math.random() * CORES_ROLETA.length);
    const resultado = CORES_ROLETA[indiceResultado];
    const odds = resultado.odds;
    const anguloGiro = calcularAnguloGiro(indiceResultado);
    roletaDisco.style.transition = 'transform 6s cubic-bezier(0.2, 0.8, 0.5, 1)';
    roletaDisco.style.transform = `rotate(${anguloGiro}deg)`;
    await new Promise(resolve => setTimeout(resolve, 6000));
    let mensagem; let classeResultado; let ganhoPerda;
    if (palpite === resultado.cor) {
        ganhoPerda = valorAposta * odds;
        saldo += ganhoPerda;
        const ganhoLiquido = valorAposta * (odds - 1);
        mensagem = `SUCESSO! Cor: ${resultado.cor.toUpperCase()} (x${odds.toFixed(1)}). Ganho: R$ ${ganhoLiquido.toFixed(2)}!`;
        classeResultado = "vitoria";
        tocarSom(somVitoria);
        registrarHistorico("Roleta", palpite.toUpperCase(), resultado.cor.toUpperCase(), ganhoLiquido, valorAposta);
    } else {
        ganhoPerda = -valorAposta;
        mensagem = `FALHA! Ponteiro em: ${resultado.cor.toUpperCase()}. Perda: R$ ${valorAposta.toFixed(2)}.`;
        classeResultado = "derrota";
        tocarSom(somDerrota);
        registrarHistorico("Roleta", palpite.toUpperCase(), resultado.cor.toUpperCase(), ganhoPerda, valorAposta);
    }
    verificarStatusRecarga();
    atualizarSaldoDisplay();
    mostrarResultado(classeResultado, mensagem);
    salvarDados();
    isApostando = false; btnApostarRoleta.disabled = false;
}

// --- FUNÇÕES DE CONFIGURAÇÃO E UX ---
function verificarStatusRecarga() {
    if (saldo >= 500.00) {
        btnRecarregar.disabled = true;
        btnRecarregar.textContent = "CRÉDITOS ALTOS (USAR ID SALVO)";
        btnRecarregar.classList.add('recarregar-alto');
    } else {
        btnRecarregar.disabled = false;
        btnRecarregar.textContent = "RECARREGAR CRÉDITOS";
        btnRecarregar.classList.remove('recarregar-alto');
    }
}
function recarregarSaldo() {
    if (confirm("CONFIRMAR RECARGA? Seu saldo voltará para R$ 100.00 e o histórico será apagado.")) {
        saldo = SALDO_INICIAL;
        historico = [];
        salvarDados();
        atualizarSaldoDisplay();
        exibirHistorico();
        mostrarResultado("alerta", "CRÉDITOS RESTAURADOS PARA R$ 100.00!");
        moedaElement.classList.remove('mostrar-cara', 'mostrar-coroa', 'girando');
        dadoElement.classList.remove('dado-girando');
        dadoResultadoDisplay.textContent = '?';
        roletaDisco.style.transform = 'rotate(-12.85deg)';
        resetarMina();
        resetarCrash();
        verificarStatusRecarga();
    }
}
function salvarNome() {
    let novoNome = inputNome.value.trim().toUpperCase();
    let senha = prompt("SIMULAÇÃO DE CADASTRO/LOGIN: Digite uma senha (mínimo 4 caracteres):");
    if (novoNome === "" || !senha || senha.length < 4) {
        alert("O ID e a senha (mínimo 4 caracteres) são obrigatórios!");
        return;
    }
    const senhaSalva = localStorage.getItem('simuladorSenha_' + novoNome);
    if (senhaSalva) {
        if (senhaSalva === senha) {
            nomeJogador = novoNome;
            localStorage.setItem('simuladorNome', novoNome);
            carregarDados();
            modalNome.style.display = 'none';
            mostrarResultado("vitoria", `LOGIN BEM SUCEDIDO! Bem-vindo, ${nomeJogador}!`);
        } else {
            alert("Senha incorreta para este ID. Tente novamente.");
            return;
        }
    } else {
        if (confirm(`CONFIRMAR CADASTRO do ID "${novoNome}"? Você será o novo dono desta conta.`)) {
            localStorage.setItem('simuladorSenha_' + novoNome, senha);
            localStorage.setItem('simuladorSaldo_' + novoNome, SALDO_INICIAL.toFixed(2));
            localStorage.setItem('simuladorHistorico_' + novoNome, JSON.stringify([]));
            localStorage.setItem('simuladorTema_' + novoNome, 'ciano');
            nomeJogador = novoNome;
            localStorage.setItem('simuladorNome', novoNome);
            carregarDados();
            modalNome.style.display = 'none';
            mostrarResultado("vitoria", `CADASTRO BEM SUCEDIDO! Bem-vindo, ${nomeJogador}!`);
        } else {
            return;
        }
    }
}

// ------------------- CRASH (FOGUETE) - LÓGICA -------------------

// Gera multiplicador de crash com 80% de chance de ser < 20x e 20% chance de ser > 20x (raro)
function gerarCrashMultiplier() {
    const p = Math.random();
    if (p < 0.8) {
        // 80%: crash entre 1.00 e 20.00, enviesado para valores baixos (mais chances perto de 1.3x etc.)
        // usamos uma potência para enviesar: pow(rand, 3) -> mais baixo; adicionamos 1
        const t = Math.pow(Math.random(), 3);
        return Math.max(1.01, 1 + t * (20 - 1)); // entre 1.01 e 20
    } else {
        // 20%: raros multiplicadores altos (20 - 100)
        const t = Math.pow(Math.random(), 2);
        return 20 + t * 80; // entre 20 e 100
    }
}

// Formatação do multiplicador para exibir
function formatMult(m) {
    if (m < 2) return `x${m.toFixed(2)}`;
    if (m < 10) return `x${m.toFixed(2)}`;
    return `x${m.toFixed(2)}`;
}

function resetarCrash() {
    // limpa estado
    crashEmAndamento = false;
    crashBet = 0;
    crashCurrent = 1.0;
    crashTarget = 1.0;
    crashAutoStop = 0.0;
    crashHasCashed = false;
    crashStartTime = 0;
    if (crashInterval) clearInterval(crashInterval);
    crashInterval = null;
    crashRocket.style.bottom = '12px';
    crashMultiplierDisplay.textContent = 'x1.00';
    crashStatusDisplay.textContent = 'PRONTO';
    crashStatusDisplay.classList.remove('green','red');
    btnStartCrash.textContent = 'LANÇAR FOGUETE';
    btnStartCrash.disabled = false;
    btnCashoutCrash.disabled = true;
}

function iniciarCrash() {
    if (crashEmAndamento || isApostando) return;

    const valorAposta = validarAposta(valorApostaCrashInput);
    if (valorAposta === null) return;

    // Deduz aposta
    crashBet = parseFloat(parseFloat(valorAposta).toFixed(2));
    crashAutoStop = parseFloat(parseFloat(autoStopCrashInput.value || 0).toFixed(2)) || 0.0;

    // Retira do saldo já no início (como nos outros jogos)
    saldo -= crashBet;
    atualizarSaldoDisplay();

    crashTarget = parseFloat(gerarCrashMultiplier().toFixed(4)); // alvo do crash
    crashCurrent = 1.0;
    crashHasCashed = false;
    crashEmAndamento = true;
    crashStartTime = Date.now();

    // UI
    crashMultiplierDisplay.textContent = formatMult(crashCurrent);
    crashStatusDisplay.textContent = 'EM VOO';
    crashStatusDisplay.classList.remove('red');
    crashStatusDisplay.classList.add('green');
    btnStartCrash.textContent = 'EM VOO...';
    btnStartCrash.disabled = true;
    btnCashoutCrash.disabled = true;

    // Inicia animação/loop do crash
    // Usamos multiplicador que cresce exponencialmente para simular jogos reais
    const tickMs = 50; // atualização a cada 50ms
    const totalDurationEstimate = 8000; // estimativa de duração máxima (não fixo)
    // ajuste de taxa de crescimento conforme alvo: queremos que alcance alvo em algum tempo aleatório curto
    const randomSpeedFactor = 0.8 + Math.random() * 1.4; // 0.8 a 2.2
    // taxa base: menor para alvos maiores; isto faz curvas realistas
    const baseK = 0.12 * randomSpeedFactor;


    if (crashInterval) clearInterval(crashInterval);
    crashInterval = setInterval(() => {
        // incremento multiplicativo: m(t+dt) = m(t) * (1 + k)
        // mas para maior controle usamos exponencial suave:
        crashCurrent = crashCurrent * (1 + baseK * (tickMs/1000) );
        if (!isFinite(crashCurrent)) crashCurrent = crashTarget;

        // Atualiza UI multiplicador
        crashMultiplierDisplay.textContent = formatMult(crashCurrent);

        // Atualiza posição do foguete (visual até 20x altura)
        const percent = Math.min(crashCurrent / 20, 1.0);
        // bottom em px relativo ao palco (240px alto). bottom inicial 12px -> max 200px.
        const bottomPx = 12 + percent * 200;
        crashRocket.style.bottom = `${bottomPx}px`;

        // Check auto stop
        if (crashAutoStop > 0 && crashCurrent >= crashAutoStop && !crashHasCashed) {
            // auto cashout
            executarCashoutCrash(true);
        }

        // Check crash
        if (crashCurrent >= crashTarget) {
            finalizarCrashPorCrash();
        }
    }, tickMs);
    // Habilita cashout manual após um pequeno delay para evitar cashouts imediatos
    setTimeout(() => {
        if (crashEmAndamento) {
            btnCashoutCrash.disabled = false;
        }
    }, 300);
}

function executarCashoutCrash(isAuto = false) {
    if (!crashEmAndamento || crashHasCashed) return;
    crashHasCashed = true;
    // cálculo do ganho (multiplicador atual)
    const ganhoTotal = crashBet * crashCurrent;
    // adiciona saldo
    saldo += ganhoTotal;
    atualizarSaldoDisplay();

    // registrar histórico: palpite informa se foi auto ou manual e qual x
    const palpiteHistorico = isAuto ? `AUTO ${crashAutoStop.toFixed(2)}x` : `CASHOUT ${crashCurrent.toFixed(2)}x`;
    const ganhoLiquido = ganhoTotal - crashBet;
    registrarHistorico('Crash', palpiteHistorico, `CASHOUT x${crashCurrent.toFixed(2)}`, ganhoLiquido, crashBet);

    // UI
    mostrarResultado("vitoria", `CASHOUT! Você retirou ${formatarMoeda(ganhoTotal)} (${crashCurrent.toFixed(2)}x).`);
    // stop interval and reset visual after short animation
    finalizarCrash(true, isAuto);
}

function finalizarCrashPorCrash() {
    // O foguete crashou; o jogador perdeu a aposta (já descontada).
    if (!crashEmAndamento) return;
    crashEmAndamento = false;
    // stop interval
    if (crashInterval) {
        clearInterval(crashInterval);
        crashInterval = null;
    }
    // explode visual
    crashRocket.classList.add('crash-explode');
    setTimeout(() => crashRocket.classList.remove('crash-explode'), 800);

    // registro histórico
    const ganhoLiquido = -crashBet;
    registrarHistorico('Crash', `-`, `CRASH x${crashTarget.toFixed(2)}`, ganhoLiquido, crashBet);

    // UI
    mostrarResultado("derrota", `CRASH! Foguete caiu em x${crashTarget.toFixed(2)}. Perda: ${formatarMoeda(crashBet)}.`);
    crashMultiplierDisplay.textContent = formatMult(crashTarget);
    crashStatusDisplay.textContent = `CRASH x${crashTarget.toFixed(2)}`;
    crashStatusDisplay.classList.remove('green');
    crashStatusDisplay.classList.add('red');

    // reset parcial: habilita botão jogar novamente
    btnStartCrash.textContent = 'LANÇAR FOGUETE';
    btnStartCrash.disabled = false;
    btnCashoutCrash.disabled = true;
    crashEmAndamento = false;
    crashHasCashed = true;

    salvarDados();
}

function finalizarCrash(wasCashout = false, isAuto = false) {
    // encerra e limpa o jogo, deixando registro já feito por executarCashoutCrash()
    if (crashInterval) {
        clearInterval(crashInterval);
        crashInterval = null;
    }
    crashEmAndamento = false;
    btnStartCrash.textContent = 'LANÇAR FOGUETE';
    btnStartCrash.disabled = false;
    btnCashoutCrash.disabled = true;
    crashStatusDisplay.classList.remove('green');
    crashStatusDisplay.classList.add(wasCashout ? 'green' : 'red');
    salvarDados();
    crashHasCashed = false;
    // reseta rocket posição após pequeno delay
    setTimeout(() => {
        crashRocket.style.bottom = '12px';
        crashMultiplierDisplay.textContent = 'x1.00';
        crashStatusDisplay.textContent = 'PRONTO';
        crashStatusDisplay.classList.remove('red','green');
    }, 800);
}

// ------------------- FIM DO CRASH -------------------

// --- EVENT LISTENERS E INICIALIZAÇÃO ---

// Menu buttons
document.querySelectorAll('.menu-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const jogo = btn.dataset.jogo;
        alternarJogo(jogo);
    });
});

// Botões e controles existentes
btnApostarMoeda.addEventListener('click', realizarApostaMoeda);
btnApostarDado.addEventListener('click', realizarApostaDado);
btnApostarRoleta.addEventListener('click', realizarApostaRoleta);
palpiteDadoSelect.addEventListener('change', atualizarOddsDado);
palpiteRoletaSelect.addEventListener('change', atualizarOddsRoleta);
btnIniciarMina.addEventListener('click', iniciarMina);
btnCashout.addEventListener('click', cashoutMina);

// Modal / nome
btnSalvarNome.addEventListener('click', salvarNome);
document.getElementById('btnEditarNome').addEventListener('click', () => { modalNome.style.display = 'flex'; });

// Recarregar / sair
btnRecarregar.addEventListener('click', recarregarSaldo);
btnSair.addEventListener('click', () => {
    if (confirm('Deseja realmente sair/trocar de ID? Isso removerá o login local, mas histórico/saldo permanecem salvos em outro ID.')) {
        localStorage.removeItem('simuladorNome');
        nomeJogador = 'Convidado';
        modalNome.style.display = 'flex';
    }
});

// Mina cashout
btnCashout.addEventListener('click', cashoutMina);

// CRASH: botões
btnStartCrash.addEventListener('click', () => {
    if (!crashEmAndamento) {
        iniciarCrash();
    }
});
btnCashoutCrash.addEventListener('click', () => {
    if (crashEmAndamento) executarCashoutCrash(false);
});

// Exibir tema
seletorTema.addEventListener('change', (e) => {
    aplicarTema(e.target.value);
});

// Inicialização
window.addEventListener('load', () => {
    carregarDados();
    alternarJogo('moeda'); // jogo padrão
    atualizarOddsDado();
    atualizarOddsRoleta();
});

// Antes de sair da página, salva dados
window.addEventListener('beforeunload', () => {
    salvarDados();
});
