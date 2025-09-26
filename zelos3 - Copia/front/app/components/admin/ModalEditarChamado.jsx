// components/admin/ModalEditarChamado.jsx
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

export default function ModalEditarChamado({ isOpen, onClose, onUpdate, chamadoInicial, error }) {
  const [chamado, setChamado] = useState(chamadoInicial || {});
  const [poolTipos, setPoolTipos] = useState([]);
  const [loading, setLoading] = useState(false);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!isOpen || loadedRef.current) return;

    const token = localStorage.getItem("token");
    if (!token) {
      console.error("Token não encontrado no localStorage");
      return;
    }

    const api = axios.create({
      baseURL: "http://localhost:3001",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      }
    });

    setLoading(true);
    api.get("/pool")
      .then(res => {
        console.log("Tipos da pool carregados:", res.data);
        const uniqueTipos = res.data.reduce((acc, current) => {
          const x = acc.find(item => item.titulo === current.titulo);
          if (!x) return acc.concat([current]);
          return acc;
        }, []);
        setPoolTipos(uniqueTipos);
        loadedRef.current = true;
      })
      .catch(err => {
        console.error("Erro ao carregar tipos da pool:", err);
        setPoolTipos([
          { id: 1, titulo: 'Manutenção' },
          { id: 2, titulo: 'Apoio Técnico' }
        ]);
        loadedRef.current = true;
      })
      .finally(() => setLoading(false));
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setChamado(chamadoInicial);
    } else {
      loadedRef.current = false;
    }
  }, [isOpen, chamadoInicial]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setChamado(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    console.log("Dados do chamado atualizado:", chamado);
    if (!chamado.numero_patrimonio || !chamado.titulo || !chamado.descricao || !chamado.tipo_id) {
      console.error("Campos obrigatórios não preenchidos");
      return;
    }
    onUpdate(chamado, poolTipos);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[rgba(0,0,0,0.79)] flex items-center justify-center z-50 p-4">
      <div className="bg-[linear-gradient(10deg,#1e2128,#282c34)] p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-xl font-bold text-red-600 mb-4">Editar Chamado</h2>

        <div className="mb-4 text-white">
          <label className="block text-white mb-2">Número de Patrimônio *</label>
          <input
            type="text"
            name="numero_patrimonio"
            placeholder="Digite o número de patrimônio"
            value={chamado.numero_patrimonio || ''}
            onChange={handleChange}
            className="w-full p-2 border border-white rounded focus:outline-none focus:ring-2 focus:ring-red-500 bg-gray-800 text-white"
          />
        </div>

        <div className="mb-4 text-white">
          <label className="block text-white mb-2">Título *</label>
          <input
            type="text"
            name="titulo"
            placeholder="Digite o título do chamado"
            value={chamado.titulo || ''}
            onChange={handleChange}
            className="w-full p-2 border border-white rounded focus:outline-none focus:ring-2 focus:ring-red-500 bg-gray-800 text-white"
          />
        </div>

        <div className="mb-4 text-white">
          <label className="block text-white mb-2">Tipo de Chamado *</label>
          {loading ? (
            <div className="w-full p-2 text-center">Carregando tipos...</div>
          ) : (
            <select
              value={chamado.tipo_id || ''}
              onChange={e => setChamado(prev => ({ ...prev, tipo_id: e.target.value }))}
              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500 bg-gray-800 text-white"
              disabled={loading}
            >
              <option value="">Selecione o tipo</option>
              {poolTipos.map(tipo => (
                <option key={tipo.id} value={tipo.id}>
                  {tipo.titulo}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="mb-4 text-white">
          <label className="block text-white mb-2">Descrição do Problema *</label>
          <textarea
            name="descricao"
            placeholder="Descreva o problema em detalhes"
            value={chamado.descricao || ''}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500 h-24 bg-gray-800 text-white"
          />
        </div>

        <div className="mb-4 text-white">
          <label className="block text-white mb-2">Status</label>
          <select
            value={chamado.status || 'aberto'}
            onChange={e => setChamado(prev => ({ ...prev, status: e.target.value }))}
            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500 bg-gray-800 text-white"
          >
            <option value="aberto">Aberto</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="fechado">Fechado</option>
          </select>
        </div>

        {error && <div className="mb-4 text-red-600 text-sm">{error}</div>}

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 transition"
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !chamado.numero_patrimonio || !chamado.titulo || !chamado.descricao || !chamado.tipo_id}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Atualizando..." : "Atualizar Chamado"}
          </button>
        </div>
      </div>
    </div>
  );
}