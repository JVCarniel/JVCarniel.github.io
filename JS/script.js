// tabela
const tabelaAnalise = {
    'S': { 'a': 'aAc', 'b': 'bBa', 'c': 'caA' },
    'A': { 'a': 'abS', 'b': 'ba' },
    'B': { 'a': 'ε', 'b': 'ε', 'c': 'cbC' },
    'C': { 'a': 'aB', 'b': 'bBA', 'c': 'cAa' }
};
//gramatica
const gramaticaGeradora = {
    'S': ['aAc', 'bBa', 'caA'],
    'A': ['abS', 'ba'],
    'B': ['cbC', 'ε'],
    'C': ['aB', 'bBA', 'cAa']
};

function abrirAba(evento, idAba) {
    let conteudosAba = document.getElementsByClassName("tab-content");
    for (let i = 0; i < conteudosAba.length; i++) {
        conteudosAba[i].classList.remove("active");
    }

    let botoesAba = document.getElementsByClassName("tab-btn");
    for (let i = 0; i < botoesAba.length; i++) {
        botoesAba[i].classList.remove("active");
    }

    document.getElementById(idAba).classList.add("active");
    evento.currentTarget.classList.add("active");
}

function gerarSentencaAleatoria() {
    let sentenca = "";
    let pilha = ['S'];
    let profundidade = 0;
    const profundidadeMaxima = 15; 

    while(pilha.length > 0) {
        let simbolo = pilha.pop();
        if (['a', 'b', 'c'].includes(simbolo)) {
            sentenca += simbolo;
        } else {
            let producoes = gramaticaGeradora[simbolo];
            let producaoEscolhida = "";

            if (profundidade > profundidadeMaxima) {
                if (simbolo === 'B') producaoEscolhida = 'ε';
                else if (simbolo === 'C') producaoEscolhida = 'aB';
                else if (simbolo === 'S') producaoEscolhida = 'aAc';
                else if (simbolo === 'A') producaoEscolhida = 'ba';
            } else {
                producaoEscolhida = producoes[Math.floor(Math.random() * producoes.length)];
            }

            if (producaoEscolhida !== 'ε') {
                for (let i = producaoEscolhida.length - 1; i >= 0; i--) {
                    pilha.push(producaoEscolhida[i]);
                }
            }
            profundidade++;
        }
    }
    
    document.getElementById('entradaSentenca').value = sentenca;
}

function iniciarAnalise() {
    let entradaBruta = document.getElementById('entradaSentenca').value;
    let divResultado = document.getElementById('mensagemResultado');
    let corpoLog = document.getElementById('corpoLog');
    let tabelaLog = document.getElementById('tabelaLog');
    
    if (entradaBruta.trim() === "") {
        divResultado.innerHTML = `<p class="error-msg">Por favor, insira ou gere uma sentença antes de analisar!</p>`;
        corpoLog.innerHTML = ''; 
        tabelaLog.style.display = 'none';
        return; 
    }
    
    let tokensEntrada = entradaBruta.replace(/\s+/g, '').split(''); 
    tokensEntrada.push('$');
    
    let pilha = ['$', 'S'];
    let ponteiro = 0;
    
    corpoLog.innerHTML = ''; 
    tabelaLog.style.display = 'table';
    
    let sucesso = false;
    let numeroPassos = 0; 

    while (pilha.length > 0) {
        numeroPassos++; 

        let topo = pilha.pop();
        let tokenAtual = tokensEntrada[ponteiro];

        let strPilha = [...pilha, topo].join('');
        let strEntrada = tokensEntrada.slice(ponteiro).join('');
        let strAcao = "";

        if (topo === '$' && tokenAtual === '$') {
            strAcao = `Aceito em ${numeroPassos} passos!`; 
            sucesso = true;
            adicionarEntradaLog(strPilha, strEntrada, strAcao, 'success');
            break;
        }

        if (['a', 'b', 'c', '$'].includes(topo)) {
            if (topo === tokenAtual) {
                strAcao = `Ler ${topo}`;
                ponteiro++;
                adicionarEntradaLog(strPilha, strEntrada, strAcao, 'normal');
            } else {
                strAcao = `Recusado em ${numeroPassos} passos! (Esperava '${topo}', encontrou '${tokenAtual}')`;
                adicionarEntradaLog(strPilha, strEntrada, strAcao, 'error');
                break;
            }
        } 
        else {
            let producao = tabelaAnalise[topo] ? tabelaAnalise[topo][tokenAtual] : undefined;
            
            if (producao !== undefined) {
                strAcao = `${topo} → ${producao}`;

                if (producao !== 'ε') {
                    for (let i = producao.length - 1; i >= 0; i--) {
                        pilha.push(producao[i]);
                    }
                }
                adicionarEntradaLog(strPilha, strEntrada, strAcao, 'normal');
            } else {
                strAcao = `Recusado em ${numeroPassos} passos! (Sem transição para M[${topo}, ${tokenAtual}])`;
                adicionarEntradaLog(strPilha, strEntrada, strAcao, 'error');
                break;
            }
        }
    }

    if (sucesso && ponteiro === tokensEntrada.length - 1) {
        divResultado.innerHTML = `<p class="success-msg">Aceito em ${numeroPassos} passos! (Sentença: "${entradaBruta}")</p>`;
    } else {
        divResultado.innerHTML = `<p class="error-msg">Recusado em ${numeroPassos} passos! (Sentença: "${entradaBruta}")</p>`;
    }
}

function adicionarEntradaLog(pilha, entrada, acao, tipo) {
    let corpoTabela = document.getElementById('corpoLog');
    let linha = document.createElement('tr');
    
    if (tipo === 'error') {
        linha.className = 'log-error';
    } else if (tipo === 'success') {
        linha.className = 'log-success';
    } else {
        linha.className = 'log-normal';
    }
    
    linha.innerHTML = `
        <td>${pilha}</td>
        <td>${entrada}</td>
        <td>${acao}</td>
    `;
    corpoTabela.appendChild(linha);
}