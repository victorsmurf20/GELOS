"use client";
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, User, FileText, Calendar, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

const ChamadosList = ({ chamados, onVerDetalhes }) => {
  return (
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
              <span>Você</span>
            </div>
            <button
              onClick={() => onVerDetalhes(chamado)}
              className="text-primary hover:underline text-sm font-medium"
            >
              Ver detalhes
            </button>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
};

export default ChamadosList;