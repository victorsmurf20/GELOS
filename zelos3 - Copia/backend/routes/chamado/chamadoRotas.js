import express from 'express';
import { obterChamadoPorId, excluirChamado, criarChamado, listarChamado, atualizarChamado } from '../../models/chamado/Chamado.js';
import authMiddleware from '../../middlewares/authMiddleware.js';

const router = express.Router();

// GET /chamado - Listar todos os chamados (com auth)
router.get("/chamado", authMiddleware, async (req, res) => {
  try {
    console.log("Usuário autenticado:", req.usuarioId); // Debug
    const chamados = await listarChamado();
    res.json(chamados);
  } catch (error) {
    console.error("Erro ao listar chamados:", error);
    res.status(500).json({ erro: "Erro ao buscar os chamados" });
  }
});

// GET /chamados/:id
router.get('/chamados/:id', authMiddleware, async (req, res) => { // Adicionado authMiddleware
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({ erro: 'ID inválido. Deve ser um número positivo.' });
    }
    const chamado = await obterChamadoPorId(id);
    if (!chamado) {
      return res.status(404).json({ erro: 'Chamado não encontrado' });
    }
    res.json(chamado);
  } catch (error) {
    console.error('Erro na rota GET /chamado/:id:', error);
    res.status(500).json({ erro: error.message || 'Erro interno no servidor' });
  }
});

// POST /CriarChamados - Corrigido com authMiddleware
router.post('/CriarChamados', authMiddleware, async (req, res) => {
  try {
    console.log("Dados recebidos para criar chamado:", req.body); // Debug
    console.log("Usuário autenticado:", req.usuarioId); // Debug

    const chamadoData = req.body;

    // Validação dos campos obrigatórios
    if (!chamadoData.numero_patrimonio || !chamadoData.descricao || !chamadoData.tipo_id) {
      return res.status(400).json({ 
        erro: 'Campos obrigatórios: numero_patrimonio, descricao, tipo_id.' 
      });
    }

    // Garantir que tipo_id seja um número
    chamadoData.tipo_id = parseInt(chamadoData.tipo_id);
    if (isNaN(chamadoData.tipo_id) || chamadoData.tipo_id <= 0) {
      return res.status(400).json({ erro: 'tipo_id deve ser um número válido.' });
    }

    // Usar o usuário autenticado se não foi fornecido
    if (!chamadoData.usuario_id) {
      chamadoData.usuario_id = req.usuarioId;
    }

    // Validar se o técnico existe (opcional)
    if (!chamadoData.tecnico_id) {
      chamadoData.tecnico_id = 1; // Técnico padrão
    }

    console.log("Dados validados para criar chamado:", chamadoData); // Debug

    const novoChamado = await criarChamado(chamadoData);
    console.log("Chamado criado com sucesso:", novoChamado); // Debug

    res.status(201).json(novoChamado);
  } catch (error) {
    console.error('Erro na rota POST /CriarChamados:', error);
    
    // Tratar erros específicos do banco
    if (error.code === 'ER_NO_REFERENCED_ROW') {
      return res.status(400).json({ 
        erro: 'Tipo ou técnico/usuário inválido. Verifique se existem no sistema.' 
      });
    }
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ 
        erro: 'Já existe um chamado aberto com este patrimônio e tipo.' 
      });
    }
    
    res.status(400).json({ erro: error.message || 'Erro ao criar o chamado' });
  }
});

// DELETE
router.delete('/DeletarChamados/:id', authMiddleware, async (req, res) => { // Adicionado authMiddleware
  try {
    const id = parseInt(req.params.id);
    if (id <= 0) {
      return res.status(400).json({ erro: 'ID inválido. Deve ser um número positivo.' });
    }
    
    // Verificar se o usuário é o dono do chamado ou admin
    const chamado = await obterChamadoPorId(id);
    if (!chamado) {
      return res.status(404).json({ erro: 'Chamado não encontrado' });
    }
    
    if (chamado.usuario_id !== req.usuarioId && req.userRole !== 'admin') {
      return res.status(403).json({ erro: 'Você não tem permissão para excluir este chamado' });
    }
    
    const result = await excluirChamado(id);
    if (result === 0) {
      return res.status(404).json({ erro: 'Chamado não encontrado' });
    }
    res.status(200).json({ message: 'Chamado excluído com sucesso', id });
  } catch (error) {
    console.error('Erro na rota DELETE /chamado/:id:', error);
    res.status(500).json({ erro: error.message || 'Erro interno no servidor' });
  }
});

// PUT
router.put('/AtualizarChamado/:id', authMiddleware, async (req, res) => { // Adicionado authMiddleware
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({ erro: 'ID inválido. Deve ser um número positivo.' });
    }

    const chamadoData = req.body;
    if (!chamadoData || Object.keys(chamadoData).length === 0) {
      return res.status(400).json({ erro: 'Dados para atualização são obrigatórios.' });
    }

    // Verificar permissão
    const chamado = await obterChamadoPorId(id);
    if (!chamado) {
      return res.status(404).json({ erro: 'Chamado não encontrado' });
    }

    if (chamado.usuario_id !== req.usuarioId && req.userRole !== 'admin') {
      return res.status(403).json({ erro: 'Você não tem permissão para atualizar este chamado' });
    }

    const affectedRows = await atualizarChamado(id, chamadoData);
    if (affectedRows === 0) {
      return res.status(404).json({ erro: 'Chamado não encontrado' });
    }
    res.status(200).json({ message: 'Chamado atualizado com sucesso!' });

  } catch (error) {
    console.error('Erro na rota PUT /chamado/:id:', error);
    res.status(500).json({ erro: error.message || 'Erro ao atualizar o chamado' });
  }
});

export default router;