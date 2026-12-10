package com.leilao.leilao_api.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CarroResponse(
        Long id,
        String marca,
        String modelo,
        Integer ano,
        String fotoUrl,
        String descricao,
        BigDecimal lanceInicial,
        LocalDateTime dataEncerramento,
        BigDecimal maiorLance,
        String usuarioMaiorLance,
        long totalLances,
        boolean encerrado,
        Long vendedorId,
        String vendedorNome
) {}