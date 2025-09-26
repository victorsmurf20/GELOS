// models/pool/Pool.js
import { create, readAll, read, update, deleteRecord } from '../../config/database.js';

const listarPool = async () => {
  try {
    return await readAll('pool');
  } catch (error) {
    console.error('Erro ao listar os pools:', error);
    throw error;
  }
};

const obterPoolPorId = async (id) => {
  try {
    const where = `id = ?`;
    const result = await read('pool', where, [id]);
    return result;
  } catch (error) {
    console.error('Erro ao obter o pool por ID:', error);
    throw error;
  }
};

const criarPool = async (PoolData) => {
  try {
    const result = await create('pool', PoolData);
    return { id: result.insertId, ...PoolData };
  } catch (error) {
    console.error('Erro ao criar pool:', error);
    throw error;
  }
};

const atualizarPool = async (id, PoolData) => {
  try {
    const fields = Object.keys(PoolData).map((key) => `${key} = ?`).join(', ');
    const values = Object.values(PoolData);
    const query = `UPDATE pool SET ${fields} WHERE id = ?`;
    const result = await update(query, [...values, id]);
    return result.affectedRows;
  } catch (error) {
    console.error('Erro ao atualizar o pool:', error);
    throw error;
  }
};

const excluirPool = async (id) => {
  try {
    return await deleteRecord('pool', `id = ${id}`);
  } catch (error) {
    console.error('Erro ao excluir o pool', error);
  }
};

export { listarPool, obterPoolPorId, criarPool, atualizarPool, excluirPool };
