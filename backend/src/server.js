const app = require('./app');
const config = require('./config');
const { connectDB } = require('./config/db');

connectDB()
    .then(() => {
        app.listen(config.port, () => {
            console.log(
                `Servidor en http://localhost:${config.port}`
            );
        });
    })
    .catch(error => {
        console.error('Error:', error.message);
        process.exit(1);
    });