const express = require('express');
const mysql = require('mysql2');
const session = require('express-session');

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use(session({
    secret: 'secreto',
    resave: false,
    saveUninitialized: true
}));

// 🔌 conexión BD
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'bd_biblioteca'
});

// 🔐 LOGIN
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    db.query(
        'SELECT * FROM usuario WHERE usuario=? AND contraseña=?',
        [username, password],
        (err, results) => {

            if (err) {
                console.log(err);
                return res.send('Error en la base de datos');
            }

            if (results.length > 0) {
                req.session.user = results[0].id;
                res.redirect('/dashboard.html');
            } else {
                res.send('Credenciales incorrectas');
            }
        }
    );
});

// 📝 REGISTRO
app.post('/registro', (req, res) => {
    const { username, password } = req.body;

    db.query(
        'INSERT INTO usuario (usuario, contraseña) VALUES (?, ?)',
        [username, password],
        (err) => {
            if (err) {
                console.log(err);
                return res.send('Error al registrar');
            }
            res.redirect('/login.html');
        }
    );
});

// 🔒 MIDDLEWARE AUTH
function auth(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login.html');
    }
    next();
}

// 📚 OBTENER LIBROS
app.get('/books', auth, (req, res) => {
    db.query(
        'SELECT * FROM libros WHERE id_usuario=?',
        [req.session.user],
        (err, results) => {
            if (err) {
                console.log(err);
                return res.send('Error al obtener libros');
            }
            res.json(results);
        }
    );
});

// ✏️ ACTUALIZAR LIBRO
app.post('/books/update/:id', auth, (req, res) => {
    const { title, author, year } = req.body;

    db.query(
        'UPDATE libros SET titulo=?, autor=?, año=? WHERE id=?',
        [title, author, year, req.params.id],
        (err) => {
            if (err) {
                console.log(err);
                return res.send('Error al actualizar');
            }
            res.redirect('/dashboard.html');
        }
    );
});

// ➕ AGREGAR LIBRO
app.post('/books', auth, (req, res) => {
    const { title, author, year } = req.body;

    db.query(
        'INSERT INTO libros (titulo, autor, año, id_usuario) VALUES (?, ?, ?, ?)',
        [title, author, year, req.session.user],
        (err) => {
            if (err) {
                console.log(err);
                return res.send('Error al agregar libro');
            }
            res.redirect('/dashboard.html');
        }
    );
});

// ❌ ELIMINAR LIBRO
app.get('/books/delete/:id', auth, (req, res) => {
    db.query(
        'DELETE FROM libros WHERE id=?',
        [req.params.id],
        (err) => {
            if (err) {
                console.log(err);
                return res.send('Error al eliminar');
            }
            res.redirect('/dashboard.html');
        }
    );
});

// 🔄 REDIRECCIÓN INICIAL
app.get('/', (req, res) => {
    res.redirect('/login.html');
});

// 🚀 SERVIDOR
app.listen(3000, () => {
    console.log('Servidor en http://localhost:3000');
});