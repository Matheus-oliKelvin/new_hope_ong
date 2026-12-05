
const formulario = document.getElementById("formulario_doacao");
const opcoes = document.getElementsByName("preco");
const opcaoOutro = document.getElementById("opcao_outro");
const painelOutro = document.getElementById("painel_outro");
const valorPersonalizado = document.getElementById("valor_personalizado");

const erroValor = document.getElementById("erro_valor");
const resumo = document.getElementById("resumo_doacao");
const resultadoReais = document.getElementById("resultado_reais");
const resultadoDolares = document.getElementById("resultado_dolares");
const resultadoFamilias = document.getElementById("resultado_familias");
const avisoDoacao = document.getElementById("aviso_doacao");


const doacoes = [];
let totalArrecadado = 0;

const custoPorFamilia = 50;

let cotacaoDolar = 0;
let erroCotacao = false;




function pegarValor() {
    let valor = 0;

    for (let i = 0; i < opcoes.length; i++) {

        if (opcoes[i].checked) {

            if (opcoes[i].value === "outro") {
                valor = parseFloat(valorPersonalizado.value);
            } else {
                valor = parseFloat(opcoes[i].value);
            }
        }
    }

   
    if (isNaN(valor) || !isFinite(valor) || valor <= 0) {
        return 0;
    }

    return valor;
}




function atualizarResumo() {

    const valor = pegarValor();

    if (valor <= 0) {
        resumo.hidden = true;

        if (opcaoOutro.checked && valorPersonalizado.value !== "") {
            erroValor.textContent = "Digite um valor maior que zero.";
            erroValor.hidden = false;
        } else {
            erroValor.hidden = true;
        }

        return;
    }

    erroValor.hidden = true;
    resumo.hidden = false;

    resultadoReais.textContent = "Doação: R$ " + valor.toFixed(2);

   
    const familias = Math.floor(valor / custoPorFamilia);

    if (familias >= 1) {
        resultadoFamilias.style.color = "#02793e" ;
    }
    else {
        resultadoFamilias.style.color = "#b30e0e" ;
    }

    if (familias === 1) {
        resultadoFamilias.textContent = "Com esse valor você ajuda a alimentar 1 família.";
    }
    else if (familias > 1) {
        resultadoFamilias.textContent = "Com esse valor você ajuda a alimentar " + familias + " famílias.";
    }
    else {
        const porcentagem = (valor / custoPorFamilia) * 100;

        resultadoFamilias.textContent = "Esse valor cobre apenas " + porcentagem.toFixed(0) + "% do custo de uma família.";
    }

    
    if (cotacaoDolar > 0) {

        const dolares = valor / cotacaoDolar;

        resultadoDolares.textContent = "Em dólares: US$ " + dolares.toFixed(2);

    }
    else if (erroCotacao) {
        resultadoDolares.textContent = "Cotação indisponível no momento.";
    }
    else {
        resultadoDolares.textContent = "Buscando cotação do dólar...";
    }
}


for (let i = 0; i < opcoes.length; i++) {

    opcoes[i].addEventListener("change", function() {

        if (opcaoOutro.checked) {
            painelOutro.hidden = false;
            valorPersonalizado.required = true;
        }
        else {
            painelOutro.hidden = true;
            valorPersonalizado.required = false;

            valorPersonalizado.value = "";
        }

      
        resumo.hidden = true;
        erroValor.hidden = true;

        atualizarResumo();
    });
}


valorPersonalizado.addEventListener("input", function() {
    atualizarResumo();
});



async function buscarCotacao() {

    try {

        const resposta = await fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL");

        if (!resposta.ok) {
            throw new Error("Erro na consulta da API");
        }

        const dados = await resposta.json();

        cotacaoDolar = parseFloat(dados.USDBRL.ask);

        if (isNaN(cotacaoDolar) || cotacaoDolar <= 0) {
            throw new Error("Cotação inválida");
        }

    }
    catch (erro) {
        console.error(erro);
        erroCotacao = true;
    }

    atualizarResumo();
}


buscarCotacao();


function verificarIdade(dataNascimento) {

    const nascimento = new Date(dataNascimento + "T12:00:00");
    const hoje = new Date();

    let idade = hoje.getFullYear() - nascimento.getFullYear();

    
    if (hoje.getMonth() < nascimento.getMonth() ||(hoje.getMonth() === nascimento.getMonth() &&hoje.getDate() < nascimento.getDate())) {

        idade = idade - 1;
    }

    return idade;
}


function limparFormulario() {

    formulario.reset();

    painelOutro.hidden = true;
    valorPersonalizado.required = false;

    resumo.hidden = true;
    erroValor.hidden = true;
}


formulario.addEventListener("submit", function(event) {

    event.preventDefault();

   
    const nome = document.getElementById("nome").value;
    const email = document.getElementById("email").value;
    const telefone = document.getElementById("telefone").value;
    const cpf = document.getElementById("cpf").value;
    const dataNascimento = document.getElementById("data_nascimento").value;

    const valor = pegarValor();


  
    const idade = verificarIdade(dataNascimento);

    if (isNaN(idade) || idade < 18) {

        alert("Você precisa pelo menos 18 anos para fazer uma doação.");

        limparFormulario();

        return;
    }


   
    const formatoCpf = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;

    if (!formatoCpf.test(cpf)) {
        alert("CPF inválido! Use o formato 000.000.000-00.");
        limparFormulario();
        return;
    }


    
    if (valor <= 0) {

        alert("Selecione um valor de doação maior que zero.");

        limparFormulario();

        return;
    }


    
    const dadosDoacao = {

        nome: nome,
        email: email,
        telefone: telefone,
        cpf: cpf,
        dataNascimento: dataNascimento,
        valor: valor

    };

    doacoes.push(dadosDoacao);

    totalArrecadado = totalArrecadado + valor;



    alert("Doação de R$ " + valor.toFixed(2) + " registrada com sucesso!");


    
    limparFormulario();

});