const Game = require('../models/Game');
const Review = require('../models/Review');

// GET /api/juegos - Obtener todos los juegos de tu biblioteca
// Soporta query params: search, genero, plataforma, completado, sort, order, page, limit
exports.obtenerTodosJuegos = async (req, res) => {
    try {
        const {
            search,
            genero,
            plataforma,
            completado,
            sort = 'fecha',
            order = 'desc',
            page = 1,
            limit = 20,
        } = req.query;

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.max(1, parseInt(limit, 10) || 20);
        const skip = (pageNum - 1) * limitNum;

        // Construir filtro
        const match = {};
        if (search) {
            const regex = new RegExp(search, 'i');
            match.$or = [{ titulo: regex }, { desarrollador: regex }];
        }
        if (genero) match.genero = genero;
        if (plataforma) match.plataforma = plataforma;
        if (typeof completado !== 'undefined' && completado !== '') {
            if (completado === 'true' || completado === 'false') {
                match.completado = completado === 'true';
            }
        }
        // Permitir filtrar por wishlist
        if (typeof req.query.wishlist !== 'undefined' && req.query.wishlist !== '') {
            if (req.query.wishlist === 'true' || req.query.wishlist === 'false') {
                match.wishlist = req.query.wishlist === 'true';
            }
        }

        // Calcular total para paginación
        const total = await Game.countDocuments(match);

        // Ordenamiento estándar (no por puntuación)
        const sortOrder = order === 'asc' ? 1 : -1;
        const sortMap = {
            fecha: { fechaCreacion: sortOrder },
            titulo: { titulo: sortOrder },
            año: { añoLanzamiento: sortOrder },
        };

        if (sort !== 'puntuacion') {
            const sortObj = sortMap[sort] || sortMap.fecha;
            const juegos = await Game.find(match).sort(sortObj).skip(skip).limit(limitNum);
            return res.json({ data: juegos, page: pageNum, limit: limitNum, total });
        }

        // Si piden ordenar por puntuación, usar agregación para calcular avg
        const agg = [
            { $match: match },
            {
                $lookup: {
                    from: 'reviews',
                    localField: '_id',
                    foreignField: 'juegoId',
                    as: 'reviews',
                },
            },
            {
                $addFields: {
                    avgRating: {
                        $cond: [
                            { $gt: [{ $size: '$reviews' }, 0] },
                            { $avg: '$reviews.puntuacion' },
                            0,
                        ],
                    },
                },
            },
            { $sort: { avgRating: sortOrder } },
            { $skip: skip },
            { $limit: limitNum },
            {
                $project: {
                    reviews: 0,
                },
            },
        ];

        const juegos = await Game.aggregate(agg);
        return res.json({ data: juegos, page: pageNum, limit: limitNum, total });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/juegos/:id - Obtener un juego específico
exports.obtenerJuegoPorId = async (req, res) => {
    try {
        const juego = await Game.findById(req.params.id);
        if (!juego) return res.status(404).json({ error: 'Juego no encontrado' });
        res.json(juego);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/juegos - Agregar juego a tu colección
exports.crearJuego = async (req, res) => {
    try {
        const { titulo, genero, plataforma, añoLanzamiento, desarrollador, imagenPortada, descripcion, completado, wishlist } = req.body;

        const nuevoJuego = new Game({
            titulo,
            genero,
            plataforma,
            añoLanzamiento,
            desarrollador,
            imagenPortada,
            descripcion,
            completado: completado || false,
            wishlist: wishlist || false
        });

        await nuevoJuego.save();
        res.status(201).json(nuevoJuego);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// PUT /api/juegos/:id - Actualizar información del juego
exports.actualizarJuego = async (req, res) => {
    try {
        const juego = await Game.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!juego) return res.status(404).json({ error: 'Juego no encontrado' });
        res.json(juego);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// POST /api/juegos/:id/wishlist - añadir a wishlist
exports.agregarAWishlist = async (req, res) => {
    try {
        const juego = await Game.findByIdAndUpdate(req.params.id, { wishlist: true }, { new: true });
        if (!juego) return res.status(404).json({ error: 'Juego no encontrado' });
        res.json(juego);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// DELETE /api/juegos/:id/wishlist - remover de wishlist
exports.removerDeWishlist = async (req, res) => {
    try {
        const juego = await Game.findByIdAndUpdate(req.params.id, { wishlist: false }, { new: true });
        if (!juego) return res.status(404).json({ error: 'Juego no encontrado' });
        res.json(juego);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/juegos/wishlist - obtener todos los juegos en wishlist
exports.obtenerWishlist = async (req, res) => {
    try {
        const juegos = await Game.find({ wishlist: true }).sort({ fechaCreacion: -1 });
        res.json(juegos);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// DELETE /api/juegos/:id - Remover juego de tu biblioteca
exports.eliminarJuego = async (req, res) => {
    try {
        const juego = await Game.findByIdAndDelete(req.params.id);
        if (!juego) return res.status(404).json({ error: 'Juego no encontrado' });
        res.json({ mensaje: 'Juego eliminado correctamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
