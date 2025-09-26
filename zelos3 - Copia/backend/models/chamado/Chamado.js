// models/Chamado.js
import { pool, create, readAll, read, update, deleteRecord } from '../../config/database.js';

const listarChamado = async () => {
  try {
    console.log('🔍 Executando listarChamado...');
    
    // Query ajustada para usar pool em vez de tipos
    const query = `
      SELECT 
        c.id,
        c.numero_patrimonio,
        c.descricao,
        c.titulo,
        c.tipo_id,
        p.titulo as tipo_nome,
        c.tecnico_id,
        c.usuario_id,
        COALESCE(c.status, 'aberto') as status,
        c.resolucao,
        c.data_fechamento,
        c.criado_em as data_criacao,
        c.atualizado_em as data_atualizacao
      FROM chamados c
      LEFT JOIN pool p ON c.tipo_id = p.id
      ORDER BY c.criado_em DESC
    `;
    
    console.log('📝 Query executada:', query);
    
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(query);
      console.log('📊 Resultado da query - Número de registros:', rows.length);
      
      if (rows.length > 0) {
        console.log('🔍 Primeira linha:');
        console.log('- ID:', rows[0].id);
        console.log('- numero_patrimonio:', rows[0].numero_patrimonio);
        console.log('- descricao:', rows[0].descricao);
        console.log('- tipo_id:', rows[0].tipo_id);
        console.log('- tipo_nome:', rows[0].tipo_nome);
        console.log('- status:', rows[0].status);
        console.log('- data_criacao:', rows[0].data_criacao);
      }
      
      return rows;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('❌ Erro ao listar os chamados:', error);
    throw error;
  }
};

const obterChamadoPorId = async (id) => {
  try {
    if (isNaN(id) || id <= 0) {
      throw new Error('ID inválido. Deve ser um número positivo.');
    }
    
    console.log('🔍 Buscando chamado por ID:', id);
    
    const query = `
      SELECT 
        c.id,
        c.numero_patrimonio,
        c.descricao,
        c.titulo,
        c.tipo_id,
        p.titulo as tipo_nome,
        c.tecnico_id,
        c.usuario_id,
        COALESCE(c.status, 'aberto') as status,
        c.resolucao,
        c.data_fechamento,
        c.criado_em as data_criacao,
        c.atualizado_em as data_atualizacao
      FROM chamados c
      LEFT JOIN pool p ON c.tipo_id = p.id
      WHERE c.id = ?
    `;
    
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(query, [id]);
      const result = rows[0] || null;
      
      console.log('📊 Chamado encontrado por ID:', result);
      
      return result;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('❌ Erro ao obter o chamado por ID:', error);
    throw error;
  }
};

// Função para criar e retornar o chamado completo
const criarChamado = async (chamadoData) => {
  try {
    console.log('🔨 Criando chamado com dados:', chamadoData);
    
    // Validar dados obrigatórios
    const { numero_patrimonio, descricao, tipo_id, tecnico_id, usuario_id, titulo } = chamadoData;
    
    if (!numero_patrimonio || !descricao || !tipo_id || !tecnico_id || !usuario_id || !titulo) {
      throw new Error('Todos os campos obrigatórios devem ser fornecidos: numero_patrimonio, descricao, tipo_id, tecnico_id, usuario_id, titulo');
    }

    const result = await create('chamados', chamadoData);
    console.log('✅ Chamado criado com ID:', result.insertId);
    
    // Buscar o chamado completo do banco após inserção
    const chamadoCompleto = await obterChamadoPorId(result.insertId);
    
    if (!chamadoCompleto) {
      console.error('❌ Falha ao recuperar o chamado criado');
      throw new Error('Falha ao recuperar o chamado criado');
    }
    
    console.log('✅ Chamado completo retornado:', chamadoCompleto);
    return chamadoCompleto;
    
  } catch (error) {
    console.error('❌ Erro ao criar chamado:', error);
    throw new Error(`Falha ao criar chamado: ${error.message}`);
  }
};

const atualizarChamado = async (id, ChamadoData) => {
  try {
    if (isNaN(id) || id <= 0) {
      throw new Error('ID inválido. Deve ser um número positivo.');
    }
    
    const setClause = Object.keys(ChamadoData)
      .map(key => `${key} = ?`)
      .join(', ');
    
    const values = [...Object.values(ChamadoData), id];
    const query = `UPDATE chamados SET ${setClause}, atualizado_em = NOW() WHERE id = ?`;
    
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.execute(query, values);
      return result.affectedRows;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('❌ Erro ao atualizar o chamado:', error);
    throw error;
  }
};

const excluirChamado = async (id) => {
  try {
    const where = 'id = ?';
    return await deleteRecord('chamados', where, [id]);
  } catch (error) {
    console.error('❌ Erro ao excluir o chamado:', error);
    throw error;
  }
};

export { listarChamado, obterChamadoPorId, criarChamado, atualizarChamado, excluirChamado };