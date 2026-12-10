package com.leilao.leilao_api.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record LanceRequest(

        @NotNull(message = "O valor do lance é obrigatório")
        @Positive(message = "O valor do lance deve ser maior que zero")
        BigDecimal valor
) {}