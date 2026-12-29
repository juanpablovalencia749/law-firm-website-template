require('dotenv').config();

const mysql = require('mysql2/promise');

async function testConnection() {
    console.log('Usuario:', process.env.DB_USER);
    console.log('Host:', process.env.DB_HOST);
    console.log('Base de datos:', process.env.DB_NAME);
    console.log('Puerto:', process.env.DB_PORT);
    console.log('Longitud de contraseña:', process.env.DB_PASSWORD?.length);

    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: Number(process.env.DB_PORT)
        });

        console.log('¡Conexión exitosa con MySQL!');

        await connection.end();

    } catch (error) {
        console.error('Código del error:', error.code);
        console.error('Mensaje:', error.message);
    }
}

testConnection();