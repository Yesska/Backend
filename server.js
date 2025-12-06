require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Servir archivos subidos en /uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Importar rutasrun
const gamesRoutes = require('./routes/games');
const reviewsRoutes = require('./routes/reviews');
const uploadRoutes = require('./routes/upload');

// Ruta base
app.get('/', (req, res) => res.json({ message: 'API GameTracker funcionando' }));

// Usar rutas
app.use('/api/juegos', gamesRoutes);
app.use('/api/reseñas', reviewsRoutes);
app.use('/api/reviews', reviewsRoutes); // alias ASCII para compatibilidad
app.use('/api/upload', uploadRoutes);

const PORT = process.env.PORT || 4000;

async function start() {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) throw new Error('MONGODB_URI no definido en .env');
        await mongoose.connect(uri);
        console.log('Conectado a MongoDB');
        app.listen(PORT, () => console.log(`Servidor escuchando en puerto ${PORT}`));
    } catch (err) {
        console.error('Error al iniciar servidor:', err.message);
        process.exit(1);
    }
}

start();
