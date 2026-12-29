require('dotenv').config();

const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const awsSslProfiles = require('aws-ssl-profiles');

const app = express();
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';

// Detrás de nginx/ALB: confiar en un proxy para req.ip y X-Forwarded-*
app.set('trust proxy', 1);

// Conexión a MySQL (en RDS usar DB_SSL=true para exigir TLS)
const db = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'consultation_app',
    port: Number(process.env.DB_PORT || 3306),
    waitForConnections: true,
    connectionLimit: 10,
    connectTimeout: 10000,
    enableKeepAlive: true,
    ssl: process.env.DB_SSL === 'true'
        ? { ca: awsSslProfiles.ca, rejectUnauthorized: true }
        : undefined
});

// Middlewares
// Cabeceras de seguridad. La CSP permite el script inline del tema, el
// JSON-LD y las fuentes de Google que usa public/index.html.
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com'],
            imgSrc: ["'self'", 'data:'],
            connectSrc: ["'self'", 'https://fonts.googleapis.com', 'https://fonts.gstatic.com'],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
            frameAncestors: ["'none'"],
            upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null
        }
    }
}));
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: false, limit: '16kb' }));

// Archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Límites para frenar spam/bots
const consultationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: 'Too many submissions from this address. Please try again later or call us.'
});

const dbStatusLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: 'Too many requests.'
});

// Ruta de prueba del servidor
app.get('/api/status', (req, res) => {
    res.json({
        success: true,
        message: 'Servidor funcionando correctamente'
    });
});

// Ruta de prueba de conexión a MySQL
app.get('/api/db-status', dbStatusLimiter, async (req, res) => {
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
app.post('/api/consultations', consultationLimiter, async (req, res) => {
    try {
        const {
            full_name,
            email,
            phone,
            case_type,
            case_description = '',
            website
        } = req.body;

        // Honeypot: los bots rellenan el campo oculto "website".
        // Fingimos éxito sin guardar nada.
        if (typeof website === 'string' && website.trim() !== '') {
            return res.redirect(303, '/success.html');
        }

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
        res.redirect(303, '/success.html');

    } catch (error) {
        console.error('Error al guardar la consulta:', error.code || '', error.message);

        res.status(500).send(
            'Something went wrong while submitting your consultation.'
        );
    }
});

// Iniciar servidor
const server = app.listen(PORT, HOST, () => {
    console.log(`Servidor ejecutándose en http://${HOST}:${PORT}`);
});

// Detectar errores del servidor
server.on('error', (error) => {
    console.error('Error al iniciar el servidor:', error);
    process.exit(1);
});

// Apagado ordenado (systemd / contenedores)
function shutdown(signal) {
    console.log(`${signal} recibido, cerrando servidor...`);

    server.close(() => {
        db.end()
            .then(() => process.exit(0))
            .catch(() => process.exit(1));
    });

    // No dejar el proceso colgado si alguna conexión no cierra
    setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
