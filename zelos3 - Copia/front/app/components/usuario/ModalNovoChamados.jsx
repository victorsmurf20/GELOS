// components/usuario/ModalNovoChamado.jsx
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

export default function ModalNovoChamado({ isOpen, onClose, onCreate, error }) {
  const [novoChamado, setNovoChamado] = useState({
    numero_patrimonio: "",
    titulo: "", // Adicionado para corresponder ao schema
    descricao: "",
    tipo_id: ""
  });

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
      setNovoChamado({ numero_patrimonio: "", titulo: "", descricao: "", tipo_id: "" });
    } else {
      loadedRef.current = false;
    }
  }, [isOpen]);

  const handleSubmit = () => {
    console.log("Dados do chamado:", novoChamado);
    if (!novoChamado.numero_patrimonio || !novoChamado.titulo || !novoChamado.descricao || !novoChamado.tipo_id) {
      console.error("Campos obrigatórios não preenchidos");
      return;
    }
    onCreate(novoChamado, poolTipos);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[rgba(0,0,0,0.79)] flex items-center justify-center z-50 p-4">
      <div className="bg-[linear-gradient(10deg,#1e2128,#282c34)] p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-xl font-bold text-red-600 mb-4">Novo Chamado</h2>

        <div className="mb-4 text-white">
          <label className="block text-white mb-2">Número de Patrimônio *</label>
          <input
            type="text"
            placeholder="Digite o número de patrimônio"
            value={novoChamado.numero_patrimonio}
            onChange={e => setNovoChamado({ ...novoChamado, numero_patrimonio: e.target.value })}
            className="w-full p-2 border border-white rounded focus:outline-none focus:ring-2 focus:ring-red-500 bg-gray-800 text-white"
          />
        </div>

        <div className="mb-4 text-white">
          <label className="block text-white mb-2">Título *</label>
          <input
            type="text"
            placeholder="Digite o título do chamado"
            value={novoChamado.titulo}
            onChange={e => setNovoChamado({ ...novoChamado, titulo: e.target.value })}
            className="w-full p-2 border border-white rounded focus:outline-none focus:ring-2 focus:ring-red-500 bg-gray-800 text-white"
          />
        </div>

        <div className="mb-4 text-white">
          <label className="block text-white mb-2">Tipo de Chamado *</label>
          {loading ? (
            <div className="w-full p-2 text-center">Carregando tipos...</div>
          ) : (
            <select
              value={novoChamado.tipo_id}
              onChange={e => setNovoChamado({ ...novoChamado, tipo_id: e.target.value })}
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
            placeholder="Descreva o problema em detalhes"
            value={novoChamado.descricao}
            onChange={e => setNovoChamado({ ...novoChamado, descricao: e.target.value })}
            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500 h-24 bg-gray-800 text-white"
          />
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
            disabled={loading || !novoChamado.numero_patrimonio || !novoChamado.titulo || !novoChamado.descricao || !novoChamado.tipo_id}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Criando..." : "Criar Chamado"}
          </button>
        </div>
      </div>
    </div>
  );
}