const express = require('express');
const router = express.Router();
const gameController = require('../controllers/gameController');

// GET /api/juegos - Obtener todos los juegos de tu biblioteca
router.get('/', gameController.obtenerTodosJuegos);

// GET /api/juegos/wishlist - Obtener juegos en wishlist
router.get('/wishlist', gameController.obtenerWishlist);

// GET /api/juegos/:id - Obtener un juego específico
router.get('/:id', gameController.obtenerJuegoPorId);

// POST /api/juegos - Agregar juego a tu colección
router.post('/', gameController.crearJuego);

// PUT /api/juegos/:id - Actualizar información del juego
router.put('/:id', gameController.actualizarJuego);

// DELETE /api/juegos/:id - Remover juego de tu biblioteca
router.delete('/:id', gameController.eliminarJuego);

// Wishlist
router.post('/:id/wishlist', gameController.agregarAWishlist);
router.delete('/:id/wishlist', gameController.removerDeWishlist);

module.exports = router;
