// Configuración y conexión a la base de datos MySQL
const mysql = require('mysql2');
require('dotenv').config();

const connection = mysql.createConnection({
	host: process.env.DB_HOST || 'localhost',
	user: process.env.DB_USER || 'root',
	password: process.env.DB_PASSWORD || '',
	database: process.env.DB_NAME || 'ArmeriaDB'
});

connection.connect((err) => {
	if (err) {
		console.error('Error de conexión a la base de datos:', err);
	} else {
		console.log('Conexión a la base de datos exitosa');
	}
});

module.exports = connection;
