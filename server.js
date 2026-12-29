//rndmpass1029!
require('dotenv').config();

console.log('Usuario:', process.env.DB_USER);
console.log('Base de datos:', process.env.DB_NAME);
console.log('Contraseña:', process.env.DB_PASSWORD);

const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 3001;

// Conexión a MySQL
const db = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'consultation_app',
    port: Number(process.env.DB_PORT || 3306),
    waitForConnections: true,
    connectionLimit: 10
});

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Ruta de prueba del servidor
app.get('/api/status', (req, res) => {
    res.json({
        success: true,
        message: 'Servidor funcionando correctamente'
    });
});

// Ruta de prueba de conexión a MySQL
app.get('/api/db-status', async (req, res) => {
    try {
        await db.query('SELECT 1');

        res.json({
            success: true,
            message: 'Conexión a MySQL establecida correctamente'
        });

    } catch (error) {
        console.error('Error de conexión a MySQL:', error.message);

        res.status(500).json({
            success: false,
            message: 'No se pudo conectar a la base de datos'
        });
    }
});

// Tipos de casos permitidos
const allowedCases = [
    'Car accident',
    'Truck accident',
    'Motorcycle accident',
    'Slip and fall',
    'Other'
];

// Recibir y guardar consultas
app.post('/api/consultations', async (req, res) => {
    try {
        const {
            full_name,
            email,
            phone,
            case_type,
            case_description = ''
        } = req.body;

        // Validar tipos de datos
        if (
            typeof full_name !== 'string' ||
            typeof email !== 'string' ||
            typeof phone !== 'string' ||
            typeof case_type !== 'string' ||
            typeof case_description !== 'string'
        ) {
            return res.status(400).send('Invalid form data.');
        }

        // Limpiar datos
        const name = full_name.trim();
        const userEmail = email.trim();
        const userPhone = phone.trim();
        const caseType = case_type.trim();
        const description = case_description.trim();

        // Validaciones
        if (
            !name ||
            !userEmail ||
            !userPhone ||
            !allowedCases.includes(caseType) ||
            name.length > 150 ||
            userEmail.length > 150 ||
            userPhone.length > 40 ||
            description.length > 5000 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)
        ) {
            return res.status(400).send('Please check the information entered.');
        }

        // Insertar registro
        const sql = `
            INSERT INTO consultations
            (full_name, email, phone, case_type, case_description)
            VALUES (?, ?, ?, ?, ?)
        `;

        await db.execute(sql, [
            name,
            userEmail,
            userPhone,
            caseType,
            description
        ]);

        // Redirigir después de guardar
        res.redirect('/success.html');

    } catch (error) {
        console.error('Error al guardar la consulta:', error);

        res.status(500).send(
            'Something went wrong while submitting your consultation.'
        );
    }
});

// Iniciar servidor
const server = app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});

// Detectar errores del servidor
server.on('error', (error) => {
    console.error('Error al iniciar el servidor:', error);
});