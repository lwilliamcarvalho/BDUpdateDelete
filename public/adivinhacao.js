// Gera número aleatório em [0, 1), multiplica por 100 e pega o menor inteiro (0 a 99)
var aleatorio = Math.random();
var numeroSecreto = Math.floor(aleatorio * 100);

function verificarPalpite() {
    var textoDigitado = document.getElementById("palpiteInput").value;
    var palpite = parseInt(textoDigitado, 10);
    var msg = document.getElementById("mensagem");

    if (isNaN(palpite) || palpite < 0 || palpite > 99) {
        msg.innerHTML = "Digite um número válido entre 0 e 99.";
        document.getElementById("caixa-adivinhacao").style.setProperty("background-color", "red");
        return;
    }

    if (palpite === numeroSecreto) {
        msg.innerHTML = "Parabéns! Você acertou o número " + numeroSecreto + "!";
        document.getElementById("caixa-adivinhacao").style.setProperty("background-color", "#DFF2E1");
    } else if (palpite > numeroSecreto) {
        msg.innerHTML = "Errou! O número secreto é MENOR que " + palpite + ".";
        document.getElementById("caixa-adivinhacao").style.setProperty("background-color", "red");
    } else {
        msg.innerHTML = "Errou! O número secreto é MAIOR que " + palpite + ".";
        document.getElementById("caixa-adivinhacao").style.setProperty("background-color", "red");
    }
}