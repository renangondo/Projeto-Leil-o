package com.leilao.leilao_api.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.leilao.leilao_api.entity.Carro;

public interface CarroRepository extends JpaRepository<Carro, Long> {

    // Anúncios de um vendedor, do mais novo para o mais antigo
    List<Carro> findByVendedorIdOrderByIdDesc(Long vendedorId);

    // Esse usuário tem algum anúncio?
    boolean existsByVendedorId(Long vendedorId);
}