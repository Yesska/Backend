const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');

// GET /api/reseñas - Obtener todas tus reseñas
router.get('/', reviewController.obtenerTodasReseñas);

// GET /api/reseñas/juego/:juegoId - Reseñas de un juego específico
router.get('/juego/:juegoId', reviewController.obtenerReseñasPorJuego);

// POST /api/reseñas - Escribir nueva reseña
router.post('/', reviewController.crearReseña);

// PUT /api/reseñas/:id - Actualizar reseña existente
router.put('/:id', reviewController.actualizarReseña);

// DELETE /api/reseñas/:id - Eliminar reseña
router.delete('/:id', reviewController.eliminarReseña);

module.exports = router;
