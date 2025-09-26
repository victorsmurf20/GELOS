"use client";
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, User, FileText, Calendar, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import { Pencil, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";

const ChamadosListAdmin = ({ chamados, onVerDetalhes, onEditar, onExcluir, setFiltroStatus, setSearchTerm }) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <input
          type="text"
          placeholder="Pesquisar por ID, título ou número de patrimônio..."
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-700 dark:border-gray-600"
        />
        <select
          onChange={(e) => setFiltroStatus(e.target.value)}
          defaultValue="todos"
          className="w-[180px] p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-700 dark:border-gray-600"
        >
          <option value="todos">Todos</option>
          <option value="aberto">Abertos</option>
          <option value="em_andamento">Em Andamento</option>
          <option value="fechado">Fechados</option>
        </select>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {chamados.map((chamado) => (
          <Card 
            key={chamado.id} 
            className={cn(
              "flex flex-col transition-all duration-300",
              "hover:shadow-lg hover:-translate-y-1 hover:scale-[1.02]"
            )}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium leading-none tracking-tight">
                #{chamado.id} - {chamado.titulo || "Chamado sem título"}
              </CardTitle>
              <Badge variant="outline" className="text-xs">
                {chamado.status?.toUpperCase() || "ABERTO"}
              </Badge>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <FileText className="h-4 w-4" />
                <span>{chamado.numero_patrimonio || "N/A"}</span>
              </div>
              <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-2">
                <Tag className="h-4 w-4" />
                <span>{chamado.tipo_nome || "Tipo não definido"}</span>
              </div>
              <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-2">
                <Calendar className="h-4 w-4" />
                <span>{chamado.data_criacao ? new Date(chamado.data_criacao).toLocaleDateString('pt-BR') : "Data inválida"}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-3 line-clamp-3">
                {chamado.descricao}
              </p>
            </CardContent>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pt-4 pb-0">
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>Usuário ID: {chamado.usuario_id}</span>
              </div>
              <div className="flex space-x-2">
                <Button variant="ghost" size="icon" onClick={() => onVerDetalhes(chamado)}>
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => onEditar(chamado)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => onExcluir(chamado.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ChamadosListAdmin;