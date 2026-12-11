package com.leilao.leilao_api.repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.leilao.leilao_api.entity.Carro;

public interface CarroRepository extends JpaRepository<Carro, Long> {

    List<Carro> findByVendedorIdOrderByIdDesc(Long vendedorId);

    boolean existsByVendedorId(Long vendedorId);

    @Query("""
            SELECT c FROM Carro c
            WHERE (:busca IS NULL
                   OR LOWER(c.marca) LIKE LOWER(CONCAT('%', :busca, '%'))
                   OR LOWER(c.modelo) LIKE LOWER(CONCAT('%', :busca, '%')))
              AND (:precoMin IS NULL OR c.lanceInicial >= :precoMin)
              AND (:precoMax IS NULL OR c.lanceInicial <= :precoMax)
              AND (:abertos IS NULL
                   OR (:abertos = true AND c.dataEncerramento > :agora)
                   OR (:abertos = false AND c.dataEncerramento <= :agora))
            """)
    Page<Carro> buscar(@Param("busca") String busca,
                       @Param("abertos") Boolean abertos,
                       @Param("precoMin") BigDecimal precoMin,
                       @Param("precoMax") BigDecimal precoMax,
                       @Param("agora") LocalDateTime agora,
                       Pageable paginacao);
}