"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import { SidebarDemo } from "../components/Sidebar/Sidebar";
import ChamadosList from "../components/usuario/ChamadosList"; // Novo import
import ModalNovoChamado from "../components/usuario/ModalNovoChamados";
import { verificaPermissao } from "../../utils/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"; // Importe do Shadcn UI
import { Users, Clock, CheckCircle, AlertCircle } from "lucide-react"; // Ícones (instale lucide-react se necessário)

export default function UsuarioPage() {
  const [user, setUser] = useState({});
  const [chamados, setChamados] = useState([]);
  const [chamadosFiltrados, setChamadosFiltrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [showNovoChamado, setShowNovoChamado] = useState(false);
  const [erroPatrimonio, setErroPatrimonio] = useState("");
  const [creatingChamado, setCreatingChamado] = useState(false);

  const getApiInstance = () => {
    const token = localStorage.getItem("token");
    return axios.create({
      baseURL: "http://localhost:3001",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      console.error("Token não encontrado, redirecionando para login");
      return (window.location.href = "/");
    }
    
    const userData = JSON.parse(localStorage.getItem("user"));
    if (!userData) {
      console.error("Dados do usuário não encontrados");
      return (window.location.href = "/");
    }
    
    if (!verificaPermissao(userData, ["usuario"])) {
      console.log("Permissão insuficiente, redirecionando para:", `/${userData.role}`);
      return (window.location.href = `/${userData.role}`);
    }
    
    setUser(userData);
  }, []);

  const carregarChamados = async () => {
    if (!user.id) return;
    
    setLoading(true);
    try {
      const api = getApiInstance();
      const response = await api.get("/chamado");
      console.log("Chamados carregados da API:", response.data);
      
      const chamadosUsuario = response.data.filter(c => c.usuario_id === user.id);
      console.log("Chamados do usuário:", chamadosUsuario);
      setChamados(chamadosUsuario);
    } catch (err) {
      console.error("Erro ao carregar chamados:", err);
      alert("Erro ao carregar chamados: " + (err.response?.data?.erro || err.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user.id) carregarChamados();
  }, [user]);

  useEffect(() => {
    let resultado = chamados;
    if (filtroStatus !== "todos") resultado = resultado.filter(c => c.status === filtroStatus);
    if (searchTerm) {
      const termo = searchTerm.toLowerCase();
      resultado = resultado.filter(
        c =>
          c.id.toString().includes(termo) ||
          (c.numero_patrimonio && c.numero_patrimonio.toLowerCase().includes(termo)) ||
          (c.descricao && c.descricao.toLowerCase().includes(termo)) ||
          (c.titulo && c.titulo.toLowerCase().includes(termo)) ||
          (c.tipo_nome && c.tipo_nome.toLowerCase().includes(termo))
      );
    }
    setChamadosFiltrados(resultado);
  }, [chamados, filtroStatus, searchTerm]);

  const handleCriarChamado = async (novoChamado, poolTipos) => {
    console.log("Criando chamado com dados:", novoChamado);
    
    if (!novoChamado.numero_patrimonio || !novoChamado.descricao || !novoChamado.tipo_id || !novoChamado.titulo) {
      setErroPatrimonio("Informe o número de patrimônio, título, descrição e selecione o tipo.");
      return false;
    }

    if (!user.id) {
      setErroPatrimonio("Usuário não identificado. Faça login novamente.");
      return false;
    }
  
    setCreatingChamado(true);
    setErroPatrimonio("");
    
    try {
      const api = getApiInstance();
      const response = await api.post("/CriarChamados", {
        numero_patrimonio: novoChamado.numero_patrimonio,
        descricao: novoChamado.descricao,
        tipo_id: parseInt(novoChamado.tipo_id),
        tecnico_id: 1,
        usuario_id: user.id,
        titulo: novoChamado.titulo
      });

      console.log("Chamado criado com sucesso:", response.data);
      
      const tipoSelecionado = poolTipos.find(t => t.id === parseInt(novoChamado.tipo_id));
      const tipoNome = tipoSelecionado ? tipoSelecionado.titulo : `Tipo ${novoChamado.tipo_id}`;
      
      const novoChamadoCompleto = {
        ...response.data,
        tipo_nome: tipoNome,
        data_criacao: response.data.criado_em || new Date().toISOString()
      };
      
      setChamados([novoChamadoCompleto, ...chamados]);
      setShowNovoChamado(false);
      setErroPatrimonio("");
      
      setTimeout(() => {
        carregarChamados();
      }, 500);
      
      return true;
    } catch (error) {
      console.error("Erro ao criar chamado:", error);
      const errorMsg = error.response?.data?.erro || error.message || "Erro ao criar chamado";
      setErroPatrimonio(errorMsg);
      alert("Erro ao criar chamado: " + errorMsg);
      return false;
    } finally {
      setCreatingChamado(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const handleVerDetalhes = (chamado) => {
    // Aqui você pode abrir um modal de detalhes ou navegar para uma página de detalhes
    console.log("Ver detalhes do chamado:", chamado);
    alert(`Detalhes do chamado #${chamado.id}: ${chamado.descricao}`);
    // Exemplo: setShowDetalhes(true); e passe o chamado para um modal
  };

  // Cálculos para as estatísticas (ajuste os status conforme seu backend)
  const totalChamados = chamados.length;
  const chamadosAbertos = chamados.filter(c => c.status === "aberto").length;
  const chamadosEmAndamento = chamados.filter(c => c.status === "em_andamento").length;
  const chamadosFechados = chamados.filter(c => c.status === "fechado").length;

  return (
    <div className="min-h-screen bg-[#282c34] text-gray-300 flex flex-col h-screen">
      <Header user={user} onLogout={handleLogout} />
      <div className="flex flex-1 overflow-hidden h-full">
        <SidebarDemo onLogout={handleLogout} />

        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-white dark:bg-neutral-900 h-full">
          <div className="mb-6 flex justify-between items-center">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-gray-100">Meus Chamados</h1>
            <button
              onClick={() => setShowNovoChamado(true)}
              disabled={creatingChamado}
              className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors duration-200 text-sm sm:text-base shadow-md disabled:opacity-50"
            >
              {creatingChamado ? "Criando..." : "Novo Chamado"}
            </button>
          </div>

          {/* Bloco adicionado: Estatísticas similares ao community2 */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card className="bg-white dark:bg-neutral-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Total Chamados
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalChamados}</div>
              </CardContent>
            </Card>
            <Card className="bg-white dark:bg-neutral-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Abertos
                </CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{chamadosAbertos}</div>
              </CardContent>
            </Card>
            <Card className="bg-white dark:bg-neutral-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Em Andamento
                </CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{chamadosEmAndamento}</div>
              </CardContent>
            </Card>
            <Card className="bg-white dark:bg-neutral-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Fechados
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{chamadosFechados}</div>
              </CardContent>
            </Card>
          </div>

          <ModalNovoChamado
            isOpen={showNovoChamado}
            onClose={() => { setShowNovoChamado(false); setErroPatrimonio(""); }}
            onCreate={handleCriarChamado}
            error={erroPatrimonio}
          />

          {loading ? (
            <div className="bg-[#1e2128] p-6 rounded-lg shadow-xl text-center">
              Carregando chamados...
            </div>
          ) : chamadosFiltrados.length === 0 ? (
            <div className="bg-[#1e2128] p-6 rounded-lg shadow-xl text-center">
              <p className="text-gray-400 mb-4">Nenhum chamado encontrado.</p>
              <button
                onClick={() => setShowNovoChamado(true)}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
              >
                Criar Primeiro Chamado
              </button>
            </div>
          ) : (
            <ChamadosList chamados={chamadosFiltrados} onVerDetalhes={handleVerDetalhes} />
          )}
        </main>
      </div>
    </div>
  );
}