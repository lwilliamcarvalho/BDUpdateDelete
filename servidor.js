var http = require('http');
var express = require('express');
var bodyParser = require('body-parser');
var { MongoClient, ObjectId } = require('mongodb');

var app = express();

// Arquivos estáticos e leitura de formulários POST
app.use(express.static('./public'));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// Motor de templates EJS
app.set('view engine', 'ejs');
app.set('views', './views');

// Substitua pelo URL do seu MongoDB
var url = '//////////'; 
var db;

MongoClient.connect(url, { useUnifiedTopology: true }, function (err, client) {
    if (err) {
        console.log('Erro ao conectar ao MongoDB:', err);
        return;
    }

    db = client.db('projeto_fullstack');
    console.log('Conectado ao MongoDB com sucesso!');

    var server = http.createServer(app);
    server.listen(3000);
    console.log('Servidor rodando na porta 3000...');
});

// Rota raiz redireciona para a página de projetos
app.get('/', function (req, res) {
    res.redirect('/Projects.html');
});


// LAB 8 & LAB 10 — USUÁRIOS (Cadastro / Login)


app.get('/cadastra', function (req, res) {
    res.sendFile(__dirname + '/public/Cadastro.html');
});

app.get('/login', function (req, res) {
    res.sendFile(__dirname + '/public/Login.html');
});

app.post('/cadastra', function (req, res) {
    var usuario = {
        Nome: req.body.Nome,
        Login: req.body.Login,
        Senha: req.body.Senha
    };

    db.collection('Usuarios').insertOne(usuario, function (err) {
        if (err) {
            console.log(err);
            return res.render('resposta', {
                status: 'Erro ao cadastrar usuário.',
                nome: usuario.Nome,
                login: usuario.Login
            });
        }

        res.render('resposta', {
            status: 'Usuário cadastrado com sucesso!',
            nome: usuario.Nome,
            login: usuario.Login
        });
    });
});

app.post('/login', function (req, res) {
    var filtro = {
        Login: req.body.Login,
        Senha: req.body.Senha
    };

    db.collection('Usuarios').findOne(filtro, function (err, encontrado) {
        if (err) {
            console.log(err);
            return res.render('resposta', {
                status: 'Erro ao realizar login.',
                nome: '',
                login: req.body.Login
            });
        }

        if (encontrado) {
            res.render('resposta', {
                status: 'Login realizado com sucesso!',
                nome: encontrado.Nome,
                login: encontrado.Login
            });
        } else {
            res.render('resposta', {
                status: 'Login ou senha inválidos!',
                nome: '',
                login: req.body.Login
            });
        }
    });
});


// LAB 9 — BLOG (Create e Read)


app.get('/blog', function (req, res) {
    db.collection('posts').find().toArray(function (err, resultados) {
        if (err) {
            console.log(err);
            return res.send('Erro ao buscar posts.');
        }
        res.render('blog', { posts: resultados });
    });
});

app.post('/salvar_post', function (req, res) {
    var novoPost = {
        titulo: req.body.titulo,
        resumo: req.body.resumo,
        conteudo: req.body.conteudo
    };

    db.collection('posts').insertOne(novoPost, function (err) {
        if (err) {
            console.log(err);
            return res.send('Erro ao salvar post.');
        }
        res.redirect('/blog');
    });
});


// LAB 10 — CARROS (CRUD + Venda)


// READ — Listagem para clientes / venda
app.get('/carros', function (req, res) {
    db.collection('Carros').find().toArray(function (err, resultados) {
        if (err) {
            console.log(err);
            return res.send('Erro ao buscar carros.');
        }
        res.render('carros_lista', { carros: resultados });
    });
});

// READ — Painel de gerência
app.get('/gerenciar_carros', function (req, res) {
    db.collection('Carros').find().toArray(function (err, resultados) {
        if (err) {
            console.log(err);
            return res.send('Erro ao carregar gerência de carros.');
        }
        res.render('carros_gerencia', { carros: resultados });
    });
});

// CREATE — Cadastrar novo carro
app.post('/salvar_carro', function (req, res) {
    var novoCarro = {
        Marca: req.body.Marca,
        Modelo: req.body.Modelo,
        Ano: parseInt(req.body.Ano, 10),
        Qtde_disponivel: parseInt(req.body.Qtde_disponivel, 10)
    };

    db.collection('Carros').insertOne(novoCarro, function (err) {
        if (err) {
            console.log(err);
            return res.send('Erro ao cadastrar carro.');
        }
        res.redirect('/gerenciar_carros');
    });
});

// UPDATE — Formulário de edição
app.get('/editar_carro/:id', function (req, res) {
    db.collection('Carros').findOne({ _id: new ObjectId(req.params.id) }, function (err, carro) {
        if (err || !carro) {
            console.log(err);
            return res.send('Carro não encontrado.');
        }
        res.render('atualizar_carro', { carro: carro });
    });
});

// UPDATE — Salvar alterações do carro
app.post('/atualizar_carro/:id', function (req, res) {
    db.collection('Carros').updateOne(
        { _id: new ObjectId(req.params.id) },
        {
            $set: {
                Marca: req.body.Marca,
                Modelo: req.body.Modelo,
                Ano: parseInt(req.body.Ano, 10),
                Qtde_disponivel: parseInt(req.body.Qtde_disponivel, 10)
            }
        },
        function (err) {
            if (err) {
                console.log(err);
                return res.send('Erro ao atualizar carro.');
            }
            res.redirect('/gerenciar_carros');
        }
    );
});

// DELETE — Remover carro
app.post('/remover_carro/:id', function (req, res) {
    db.collection('Carros').deleteOne({ _id: new ObjectId(req.params.id) }, function (err) {
        if (err) {
            console.log(err);
            return res.send('Erro ao remover carro.');
        }
        res.redirect('/gerenciar_carros');
    });
});

// UPDATE — Vender carro (decrementa quantidade até 0)
app.post('/vender_carro/:id', function (req, res) {
    var filtro = { _id: new ObjectId(req.params.id) };

    db.collection('Carros').findOne(filtro, function (err, carro) {
        if (err || !carro) {
            return res.redirect('/carros');
        }

        if (carro.Qtde_disponivel > 0) {
            db.collection('Carros').updateOne(
                filtro,
                { $inc: { Qtde_disponivel: -1 } },
                function (err) {
                    if (err) console.log(err);
                    res.redirect('/carros');
                }
            );
        } else {
            res.redirect('/carros');
        }
    });
});