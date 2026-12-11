package com.leilao.leilao_api.dto;

import java.util.List;

public record PaginaResponse<T>(
        List<T> itens,       // os carros desta página
        int pagina,          // número da página atual (começa em 0)
        int totalPaginas,    // quantas páginas existem
        long totalItens      // quantos carros no total (com os filtros)
) {}