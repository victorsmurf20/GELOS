"use client";
import React, { useState, useEffect, lazy, Suspense, useMemo, useCallback, useRef } from "react";
import axios from "axios";
import Header from "../components/Header";
import { SidebarDemo } from "../components/Sidebar/Sidebar";
const ChamadosListAdmin = lazy(() => import("../components/admin/ChamadosListAdmin"));
const ModalNovoChamado = lazy(() => import("../components/usuario/ModalNovoChamados"));
const ModalEditarChamado = lazy(() => import("../components/admin/ModalEditarChamado"));
import { verificaPermissao } from "../../utils/auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Activity, TrendingUp, Users, Clock, CheckCircle, AlertCircle, FileText, ArrowUpRight, ArrowUp, Clipboard, Plus, BarChart3, Trash2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Hook customizado para debounce
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [value, delay]);

  return debouncedValue;
}

// Subcomponentes movidos pra fora pra evitar erros de hooks
const StatsOverview = React.memo(({ totalChamados, chamadosAbertos, chamadosEmAndamento, chamadosFechados }) => (
  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
    <Card className="bg-white dark:bg-neutral-800">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-900 dark:text-gray-100">Total Chamados</CardTitle>
        <Users className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalChamados}</div>
      </CardContent>
    </Card>
    <Card className="bg-white dark:bg-neutral-800">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-900 dark:text-gray-100">Abertos</CardTitle>
        <AlertCircle className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{chamadosAbertos}</div>
      </CardContent>
    </Card>
    <Card className="bg-white dark:bg-neutral-800">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-900 dark:text-gray-100">Em Andamento</CardTitle>
        <Clock className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{chamadosEmAndamento}</div>
      </CardContent>
    </Card>
    <Card className="bg-white dark:bg-neutral-800">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-900 dark:text-gray-100">Fechados</CardTitle>
        <CheckCircle className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{chamadosFechados}</div>
      </CardContent>
    </Card>
  </div>
));

const QuickActions = React.memo(({ setShowNovoChamado, chartData }) => (
  <div className="mb-8">
    <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">Funcionalidades Rápidas</h2>
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card className="bg-white dark:bg-neutral-800 border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
        <CardHeader className="flex flex-row items-center space-x-4 pb-2">
          <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
            <Plus className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <CardTitle className="text-lg font-medium">Criar Chamado</CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              Inicie um novo chamado em segundos com o formulário rápido.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Button onClick={() => setShowNovoChamado(true)} variant="outline" className="w-full">
            Criar Agora
          </Button>
        </CardContent>
      </Card>
      <Card className="col-span-2 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-neutral-800 dark:to-neutral-900 border-0 shadow-md hover:shadow-lg transition-shadow duration-200">
        <CardHeader>
          <CardTitle className="text-xl font-semibold flex items-center">
            <BarChart3 className="h-6 w-6 mr-2 text-blue-600 dark:text-blue-400" />
            Relatórios de Chamados
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Visão geral da evolução dos seus chamados ao longo do tempo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="abertos" stroke="#8884d8" name="Abertos" />
                <Line type="monotone" dataKey="fechados" stroke="#82ca9d" name="Fechados" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-muted-foreground">Nenhum dado disponível para o relatório.</p>
          )}
          <Button variant="outline" className="mt-4 w-full" onClick={() => alert("Mais detalhes em desenvolvimento!")}>
            Ver Detalhes Completos
          </Button>
        </CardContent>
      </Card>
    </div>
  </div>
));

const RightSidebar = React.memo(({ totalChamados, chamadosAbertos, chamadosEmAndamento, atividades, chamadosRecentes }) => (
  <div className="w-80 flex-shrink-0 bg-gradient-to-b from-blue-50 to-blue-100 dark:from-neutral-800 dark:to-neutral-900 border-l border-gray-200 dark:border-neutral-700 p-4 hidden lg:block sticky top-0 h-full">
    <Card className="mb-4 bg-transparent border-0">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-blue-900 dark:text-blue-100 flex items-center">
          <Clipboard className="h-5 w-5 mr-2" />
          Resumo
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">Pontos: {totalChamados * 10}</div>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" className="border-blue-500 text-blue-500 hover:bg-blue-50">
            <ArrowUpRight className="h-4 w-4 mr-1" /> Atualizar
          </Button>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
            <ArrowUp className="h-4 w-4 mr-1" /> Upgrade Pro
          </Button>
        </div>
      </CardContent>
    </Card>
    <Card className="mb-4 bg-transparent border-0">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-blue-900 dark:text-blue-100 flex items-center">
          <Activity className="h-5 w-5 mr-2" />
          Atividade
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {atividades.map((atividade) => (
          <div key={atividade.id} className="flex items-center justify-between text-sm py-1">
            <div className="flex items-center">
              <atividade.icone className="h-4 w-4 mr-2 text-blue-500" />
              <span>{atividade.descricao}</span>
            </div>
            <div className="text-right">
              <div className="font-medium">{atividade.valor}</div>
              <div className="text-xs text-gray-500">{atividade.data}</div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
    <Card className="mb-4 bg-transparent border-0">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-blue-900 dark:text-blue-100">Chamados Recentes</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {chamadosRecentes.map((chamado) => (
              <TableRow key={chamado.id}>
                <TableCell className="font-medium">#{chamado.id} - {chamado.titulo}</TableCell>
                <TableCell>{new Date(chamado.data_criacao).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge variant={chamado.status === "fechado" ? "default" : chamado.status === "em_andamento" ? "secondary" : "destructive"}>
                    {chamado.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {chamadosRecentes.length === 0 && <p className="text-sm text-gray-500 text-center py-4">Nenhum chamado recente.</p>}
      </CardContent>
    </Card>
  </div>
));

export default function AdminPage() {
  const [user, setUser] = useState({});
  const [chamados, setChamados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [showNovoChamado, setShowNovoChamado] = useState(false);
  const [showEditarChamado, setShowEditarChamado] = useState(false);
  const [chamadoSelecionado, setChamadoSelecionado] = useState(null);
  const [erroPatrimonio, setErroPatrimonio] = useState("");
  const [creatingChamado, setCreatingChamado] = useState(false);
  const [updatingChamado, setUpdatingChamado] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  // Debounce do searchTerm (300ms de delay)
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const getApiInstance = useCallback(() => {
    const token = localStorage.getItem("token");
    return axios.create({
      baseURL: "http://localhost:3001",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/";
      return;
    }
    
    const userData = JSON.parse(localStorage.getItem("user"));
    if (!userData || !verificaPermissao(userData, ["admin"])) {
      window.location.href = `/${userData?.role || ""}`;
      return;
    }
    
    setUser(userData);
  }, []);

  const carregarChamados = useCallback(async () => {
    if (!user.id) return;
    setLoading(true);
    try {
      const api = getApiInstance();
      const response = await api.get("/chamado");
      setChamados(response.data);
    } catch (err) {
      alert("Erro ao carregar chamados: " + (err.response?.data?.erro || err.message));
    } finally {
      setLoading(false);
    }
  }, [user.id, getApiInstance]);

  useEffect(() => {
    if (user.id) carregarChamados();
  }, [user.id, carregarChamados]);

  // Memoize filtragem usando o debouncedSearchTerm
  const chamadosFiltrados = useMemo(() => {
    let resultado = chamados;
    if (filtroStatus !== "todos") resultado = resultado.filter(c => c.status === filtroStatus);
    if (debouncedSearchTerm) {
      const termo = debouncedSearchTerm.toLowerCase();
      resultado = resultado.filter(
        c =>
          c.id.toString().includes(termo) ||
          (c.numero_patrimonio && c.numero_patrimonio.toLowerCase().includes(termo)) ||
          (c.titulo && c.titulo.toLowerCase().includes(termo)) ||
          (c.descricao && c.descricao.toLowerCase().includes(termo)) ||
          (c.tipo_nome && c.tipo_nome.toLowerCase().includes(termo))
      );
    }
    return resultado;
  }, [chamados, filtroStatus, debouncedSearchTerm]);

  // Memoize stats
  const { totalChamados, chamadosAbertos, chamadosEmAndamento, chamadosFechados } = useMemo(() => ({
    totalChamados: chamados.length,
    chamadosAbertos: chamados.filter(c => c.status === "aberto").length,
    chamadosEmAndamento: chamados.filter(c => c.status === "em_andamento").length,
    chamadosFechados: chamados.filter(c => c.status === "fechado").length,
  }), [chamados]);

  // Memoize chart data
  const chartData = useMemo(() => {
    const dadosGrafico = chamados.reduce((acc, chamado) => {
      const mes = new Date(chamado.data_criacao).toLocaleString('default', { month: 'short', year: 'numeric' });
      if (!acc[mes]) acc[mes] = { mes, abertos: 0, fechados: 0 };
      if (chamado.status === 'aberto') acc[mes].abertos++;
      if (chamado.status === 'fechado') acc[mes].fechados++;
      return acc;
    }, {});
    return Object.values(dadosGrafico).sort((a, b) => new Date(a.mes) - new Date(b.mes));
  }, [chamados]);

  // Memoize atividades
  const atividades = useMemo(() => [
    { id: 1, descricao: `Chamado #${chamados[0]?.id || 123} aberto`, valor: "+1 chamado", data: "Hoje", icone: AlertCircle },
    { id: 2, descricao: `Atualização em chamado #${chamados[1]?.id || 456}`, valor: "Em andamento", data: "Ontem", icone: Clock },
    { id: 3, descricao: `Chamado #${chamados[2]?.id || 789} fechado`, valor: "-1 pendente", data: "2 dias atrás", icone: CheckCircle },
  ], [chamados]);

  // Memoize chamados recentes
  const chamadosRecentes = useMemo(() => chamados.slice(-3).reverse(), [chamados]);

  const handleCriarChamado = useCallback(async (novoChamado, poolTipos) => {
    if (!novoChamado.numero_patrimonio || !novoChamado.descricao || !novoChamado.tipo_id || !novoChamado.titulo || !user.id) {
      setErroPatrimonio("Campos obrigatórios faltando ou usuário não identificado.");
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
      const tipoSelecionado = poolTipos.find(t => t.id === parseInt(novoChamado.tipo_id));
      const novoChamadoCompleto = {
        ...response.data,
        tipo_nome: tipoSelecionado ? tipoSelecionado.titulo : `Tipo ${novoChamado.tipo_id}`,
        data_criacao: response.data.criado_em || new Date().toISOString()
      };
      setChamados(prev => [novoChamadoCompleto, ...prev]);
      setShowNovoChamado(false);
      setTimeout(carregarChamados, 500);
      return true;
    } catch (error) {
      const errorMsg = error.response?.data?.erro || error.message || "Erro ao criar chamado";
      setErroPatrimonio(errorMsg);
      return false;
    } finally {
      setCreatingChamado(false);
    }
  }, [user.id, getApiInstance, carregarChamados]);

  const handleEditarChamado = useCallback(async (chamadoAtualizado, poolTipos) => {
    if (!chamadoAtualizado.id) return false;
    setUpdatingChamado(true);
    setErroPatrimonio("");
    try {
      const api = getApiInstance();
      await api.put(`/AtualizarChamado/${chamadoAtualizado.id}`, chamadoAtualizado);
      setChamados(prev => prev.map(c => c.id === chamadoAtualizado.id ? { ...c, ...chamadoAtualizado } : c));
      setShowEditarChamado(false);
      setChamadoSelecionado(null);
      setTimeout(carregarChamados, 500);
      return true;
    } catch (error) {
      const errorMsg = error.response?.data?.erro || error.message || "Erro ao editar chamado";
      setErroPatrimonio(errorMsg);
      return false;
    } finally {
      setUpdatingChamado(false);
    }
  }, [getApiInstance, carregarChamados]);

  const handleExcluirChamado = useCallback((id) => {
    setIdToDelete(id);
    setShowConfirmDelete(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!idToDelete) return;
    try {
      const api = getApiInstance();
      await api.delete(`/DeletarChamados/${idToDelete}`);
      setChamados(prev => prev.filter(c => c.id !== idToDelete));
    } catch (error) {
      alert("Erro ao excluir chamado: " + (error.response?.data?.erro || error.message));
    } finally {
      setShowConfirmDelete(false);
      setIdToDelete(null);
    }
  }, [idToDelete, getApiInstance]);

  const handleAbrirEditar = useCallback((chamado) => {
    setChamadoSelecionado(chamado);
    setShowEditarChamado(true);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.clear();
    window.location.href = "/";
  }, []);

  const handleVerDetalhes = useCallback((chamado) => {
    alert(`Detalhes do chamado #${chamado.id}: ${chamado.descricao}`);
  }, []);

  return (
    <div className="min-h-screen bg-[#282c34] text-gray-300 flex flex-col h-screen">
      <Header user={user} onLogout={handleLogout} />
      <div className="flex flex-1 overflow-hidden h-full">
        <SidebarDemo onLogout={handleLogout} className="w-80 flex-shrink-0" />

        <div className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-white dark:bg-neutral-900 h-full">
            <div className="mb-6 flex justify-between items-center">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-gray-100">Todos os Chamados</h1>
              <button
                onClick={() => setShowNovoChamado(true)}
                disabled={creatingChamado}
                className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors duration-200 text-sm sm:text-base shadow-md disabled:opacity-50"
              >
                {creatingChamado ? "Criando..." : "Novo Chamado"}
              </button>
            </div>

            <StatsOverview 
              totalChamados={totalChamados}
              chamadosAbertos={chamadosAbertos}
              chamadosEmAndamento={chamadosEmAndamento}
              chamadosFechados={chamadosFechados}
            />

            <QuickActions 
              setShowNovoChamado={setShowNovoChamado}
              chartData={chartData}
            />

            <Suspense fallback={<div className="text-center p-4">Carregando...</div>}>
              {showNovoChamado && (
                <ModalNovoChamado
                  isOpen={showNovoChamado}
                  onClose={() => { setShowNovoChamado(false); setErroPatrimonio(""); }}
                  onCreate={handleCriarChamado}
                  error={erroPatrimonio}
                />
              )}
              {showEditarChamado && chamadoSelecionado && (
                <ModalEditarChamado
                  isOpen={showEditarChamado}
                  onClose={() => { setShowEditarChamado(false); setErroPatrimonio(""); setChamadoSelecionado(null); }}
                  onUpdate={handleEditarChamado}
                  chamadoInicial={chamadoSelecionado}
                  error={erroPatrimonio}
                />
              )}
              <AlertDialog open={showConfirmDelete} onOpenChange={setShowConfirmDelete}>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <div className="flex items-center">
                      <Trash2 className="h-6 w-6 text-red-600 mr-2" />
                      <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                    </div>
                    <AlertDialogDescription>
                      Tem certeza que deseja excluir este chamado? Essa ação não pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setIdToDelete(null)}>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleConfirmDelete}>Excluir</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </Suspense>

            {loading ? (
              <div className="bg-[#1e2128] p-6 rounded-lg shadow-xl text-center">Carregando chamados...</div>
            ) : chamadosFiltrados.length === 0 ? (
              <div className="bg-[#1e2128] p-6 rounded-lg shadow-xl text-center">
                <p className="text-gray-400 mb-4">Nenhum chamado encontrado.</p>
                <button
                  onClick={() => setShowNovoChamado(true)}
                  className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors duration-200"
                >
                  Criar Primeiro Chamado
                </button>
              </div>
            ) : (
              <Suspense fallback={<div className="text-center p-4">Carregando lista...</div>}>
                <ChamadosListAdmin 
                  chamados={chamadosFiltrados} 
                  onVerDetalhes={handleVerDetalhes}
                  onEditar={handleAbrirEditar}
                  onExcluir={handleExcluirChamado}
                  setFiltroStatus={setFiltroStatus}
                  setSearchTerm={setSearchTerm}
                />
              </Suspense>
            )}
          </main>
        </div>

        <RightSidebar 
          totalChamados={totalChamados}
          chamadosAbertos={chamadosAbertos}
          chamadosEmAndamento={chamadosEmAndamento}
          atividades={atividades}
          chamadosRecentes={chamadosRecentes}
        />
      </div>
    </div>
  );
}