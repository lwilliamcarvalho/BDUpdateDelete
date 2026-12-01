var canvas = document.getElementById("canvasAnimacao");
var ctx = canvas.getContext("2d");

var larguraCanvas = 300;
var alturaCanvas = 300;

var img = new Image();
img.src = "/ball.jpg"; // Coloque a imagem dentro da pasta ./public

var larguraImg = 50;
var alturaImg = 50;

// Começa centralizada no canvas
var xCentro = larguraCanvas / 2;
var yCentro = alturaCanvas / 2;

document.addEventListener("mousemove", function (evento) {
    var rect = canvas.getBoundingClientRect();
    var xMouse = evento.clientX - rect.left;
    var yMouse = evento.clientY - rect.top;

    // Mantém o centro da imagem dentro dos limites do canvas (0 a 300),
    // garantindo que a imagem nunca suma mesmo se o mouse sair do canvas
    var metadeW = larguraImg / 2;
    var metadeH = alturaImg / 2;

    if (xMouse < metadeW) xMouse = metadeW;
    if (xMouse > larguraCanvas - metadeW) xMouse = larguraCanvas - metadeW;

    if (yMouse < metadeH) yMouse = metadeH;
    if (yMouse > alturaCanvas - metadeH) yMouse = alturaCanvas - metadeH;

    xCentro = xMouse;
    yCentro = yMouse;
});

function animacao() {
    ctx.clearRect(0, 0, larguraCanvas, alturaCanvas);

    // Centraliza o ponteiro na imagem subtraindo metade da largura e altura
    var drawX = xCentro - (larguraImg / 2);
    var drawY = yCentro - (alturaImg / 2);

    ctx.beginPath();
    ctx.drawImage(img, drawX, drawY, larguraImg, alturaImg);
    ctx.closePath();

    requestAnimationFrame(animacao);
}

animacao();