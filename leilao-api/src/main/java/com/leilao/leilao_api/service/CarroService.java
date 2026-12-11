package com.leilao.leilao_api.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.leilao.leilao_api.dto.CarroRequest;
import com.leilao.leilao_api.dto.CarroResponse;
import com.leilao.leilao_api.dto.PaginaResponse;
import com.leilao.leilao_api.entity.Carro;
import com.leilao.leilao_api.entity.Lance;
import com.leilao.leilao_api.entity.Usuario;
import com.leilao.leilao_api.repository.CarroRepository;
import com.leilao.leilao_api.repository.LanceRepository;
import com.leilao.leilao_api.repository.UsuarioRepository;

@Service
public class CarroService {

    private final CarroRepository carroRepository;
    private final LanceRepository lanceRepository;
    private final UsuarioRepository usuarioRepository;

    public CarroService(CarroRepository carroRepository,
                        LanceRepository lanceRepository,
                        UsuarioRepository usuarioRepository) {
        this.carroRepository = carroRepository;
        this.lanceRepository = lanceRepository;
        this.usuarioRepository = usuarioRepository;
    }

    // Busca com filtros, ordenação e paginação (usada na Home)
    public PaginaResponse<CarroResponse> buscar(String busca, String status,
                                                BigDecimal precoMin, BigDecimal precoMax,
                                                String ordenar, int pagina, int tamanho) {

        // Texto vazio conta como "sem busca"
        String termo = (busca == null || busca.isBlank()) ? null : busca.trim();

        // "abertos" → true | "encerrados" → false | qualquer outra coisa → null (todos)
        Boolean abertos = switch (status == null ? "" : status) {
            case "abertos" -> true;
            case "encerrados" -> false;
            default -> null;
        };

        Sort ordem = switch (ordenar == null ? "" : ordenar) {
            case "encerramento" -> Sort.by("dataEncerramento").ascending();
            case "menorPreco" -> Sort.by("lanceInicial").ascending();
            case "maiorPreco" -> Sort.by("lanceInicial").descending();
            default -> Sort.by("id").descending(); // mais recentes
        };

        // Proteção: no mínimo 1 e no máximo 50 por página
        int tamanhoSeguro = Math.min(Math.max(tamanho, 1), 50);
        PageRequest paginacao = PageRequest.of(Math.max(pagina, 0), tamanhoSeguro, ordem);

        Page<Carro> resultado = carroRepository.buscar(termo, abertos, precoMin, precoMax,
                LocalDateTime.now(), paginacao);

        return new PaginaResponse<>(
                resultado.getContent().stream().map(this::paraResposta).toList(),
                resultado.getNumber(),
                resultado.getTotalPages(),
                resultado.getTotalElements()
        );
    }

    public List<CarroResponse> listarDoVendedor(Long usuarioId) {
        return carroRepository.findByVendedorIdOrderByIdDesc(usuarioId)
                .stream()
                .map(this::paraResposta)
                .toList();
    }

    public CarroResponse buscarPorId(Long id) {
        return paraResposta(buscarEntidade(id));
    }

    public CarroResponse cadastrar(CarroRequest dados, Long usuarioId) {
        Usuario vendedor = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));

        Carro carro = new Carro();
        preencherDados(carro, dados);
        carro.setVendedor(vendedor);

        return paraResposta(carroRepository.save(carro));
    }

    @Transactional
    public CarroResponse atualizar(Long id, CarroRequest dados, Long usuarioId) {
        Carro carro = buscarEntidade(id);
        verificarSePodeAlterar(carro, usuarioId, "editar");

        preencherDados(carro, dados);
        return paraResposta(carroRepository.save(carro));
    }

    @Transactional
    public void excluir(Long id, Long usuarioId) {
        Carro carro = buscarEntidade(id);
        verificarSePodeAlterar(carro, usuarioId, "excluir");

        carroRepository.delete(carro);
    }

    public Carro buscarEntidade(Long id) {
        return carroRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Carro não encontrado"));
    }

    // Usado no cadastro E na edição, para não repetir código
    private void preencherDados(Carro carro, CarroRequest dados) {
        carro.setMarca(dados.marca().trim());
        carro.setModelo(dados.modelo().trim());
        carro.setAno(dados.ano());
        carro.setFotoUrl(dados.fotoUrl());
        carro.setDescricao(dados.descricao());
        carro.setLanceInicial(dados.lanceInicial());
        carro.setDataEncerramento(dados.dataEncerramento());
    }

    // Regras 1 e 2: só o dono, e só se ainda não tiver lances
    private void verificarSePodeAlterar(Carro carro, Long usuarioId, String acao) {
        boolean ehDono = carro.getVendedor() != null && carro.getVendedor().getId().equals(usuarioId);

        if (!ehDono) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Você só pode " + acao + " os seus próprios anúncios");
        }

        if (lanceRepository.countByCarroId(carro.getId()) > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Não é possível " + acao + " um anúncio que já recebeu lances");
        }
    }

    private CarroResponse paraResposta(Carro carro) {
        Optional<Lance> maiorLance = lanceRepository.findFirstByCarroIdOrderByValorDesc(carro.getId());
        long totalLances = lanceRepository.countByCarroId(carro.getId());
        Usuario vendedor = carro.getVendedor();

        return new CarroResponse(
                carro.getId(),
                carro.getMarca(),
                carro.getModelo(),
                carro.getAno(),
                carro.getFotoUrl(),
                carro.getDescricao(),
                carro.getLanceInicial(),
                carro.getDataEncerramento(),
                maiorLance.map(Lance::getValor).orElse(null),
                maiorLance.map(lance -> lance.getUsuario().getNome()).orElse(null),
                totalLances,
                carro.estaEncerrado(),
                vendedor != null ? vendedor.getId() : null,
                vendedor != null ? vendedor.getNome() : null
        );
    }
}