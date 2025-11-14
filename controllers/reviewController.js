const Review = require('../models/Review');

// GET /api/reseñas - Obtener todas tus reseñas
exports.obtenerTodasReseñas = async (req, res) => {
    try {
        const reseñas = await Review.find().populate('juegoId');
        res.json(reseñas);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/reseñas/juego/:juegoId - Reseñas de un juego específico
exports.obtenerReseñasPorJuego = async (req, res) => {
    try {
        const reseñas = await Review.find({ juegoId: req.params.juegoId }).populate('juegoId');
        res.json(reseñas);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/reseñas - Escribir nueva reseña
exports.crearReseña = async (req, res) => {
    try {
        const { juegoId, puntuacion, textoReseña, horasJugadas, dificultad, recomendaria } = req.body;

        const nuevaReseña = new Review({
            juegoId,
            puntuacion,
            textoReseña,
            horasJugadas,
            dificultad,
            recomendaria
        });

        await nuevaReseña.save();
        await nuevaReseña.populate('juegoId');
        res.status(201).json(nuevaReseña);
    } catch (err) {
        console.error('Error creando reseña:', err);
        if (err.name === 'ValidationError') {
            const details = Object.keys(err.errors).reduce((acc, key) => {
                acc[key] = err.errors[key].message;
                return acc;
            }, {});
            return res.status(400).json({ error: 'ValidationError', details });
        }
        res.status(400).json({ error: err.message });
    }
};

// PUT /api/reseñas/:id - Actualizar reseña existente
exports.actualizarReseña = async (req, res) => {
    try {
        req.body.fechaActualizacion = Date.now();
        const reseña = await Review.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('juegoId');
        if (!reseña) return res.status(404).json({ error: 'Reseña no encontrada' });
        res.json(reseña);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// DELETE /api/reseñas/:id - Eliminar reseña
exports.eliminarReseña = async (req, res) => {
    try {
        const reseña = await Review.findByIdAndDelete(req.params.id);
        if (!reseña) return res.status(404).json({ error: 'Reseña no encontrada' });
        res.json({ mensaje: 'Reseña eliminada correctamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
