// routes/poolRotas.js
import express from 'express';
import { 
    obterPoolPorId, 
    excluirPool, 
    criarPool, 
    listarPool,
    atualizarPool
} from '../../models/pool/Pool.js';
import authMiddleware from '../../middlewares/authMiddleware.js';

const router = express.Router();

// GET /pool → usado pelo técnico para listar
router.get("/pool", authMiddleware, async (req, res) => {
    try {
        const pool = await listarPool();
        res.json(pool);
    } catch (error) {
        res.status(500).json({ error: "Erro ao buscar os pools" });
    }
});

// GET /pool/:id
router.get('/pool/:id', authMiddleware, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const pool = await obterPoolPorId(id);
        if (!pool) return res.status(404).json({ erro: 'Pool não encontrado' });
        res.json(pool);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// POST /pool → usado pelo usuário para criar
router.post('/pool', authMiddleware, async (req, res) => {
    try {
        const userId = req.usuarioId; 
        const poolData = req.body;

        if (!poolData.titulo || !poolData.descricao) {
            return res.status(400).json({ erro: 'Título e descrição são obrigatórios.' });
        }

        const novoPool = await criarPool({ ...poolData, created_by: userId });
        res.status(201).json(novoPool);
    } catch (error) {
        res.status(400).json({ erro: error.message });
    }
});

// PUT /pool/:id
router.put('/pool/:id', authMiddleware, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const poolData = req.body;
      const affectedRows = await atualizarPool(id, poolData);
      if (affectedRows === 0) {
        return res.status(404).json({ erro: 'Pool não encontrado' });
      }
      res.status(200).json({ message: 'Pool atualizado com sucesso!' });
    } catch (error) {
      res.status(500).json({ erro: error.message });
    }
});

// DELETE /pool/:id
router.delete('/pool/:id', authMiddleware, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const result = await excluirPool(id);
        if (result === 0) {
            return res.status(404).json({ erro: 'Pool não encontrado' });
        }
        res.status(200).json({ message: 'Pool excluído com sucesso', id });
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

export default router;
