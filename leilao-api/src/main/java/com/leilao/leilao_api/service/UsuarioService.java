package com.leilao.leilao_api.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.leilao.leilao_api.dto.CadastroRequest;
import com.leilao.leilao_api.dto.LoginRequest;
import com.leilao.leilao_api.dto.UsuarioResponse;
import com.leilao.leilao_api.dto.UsuarioUpdateRequest;
import com.leilao.leilao_api.entity.Usuario;
import com.leilao.leilao_api.repository.CarroRepository;
import com.leilao.leilao_api.repository.LanceRepository;
import com.leilao.leilao_api.repository.UsuarioRepository;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final LanceRepository lanceRepository;
    private final CarroRepository carroRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public UsuarioService(UsuarioRepository usuarioRepository,
                      LanceRepository lanceRepository,
                      CarroRepository carroRepository) {
        this.usuarioRepository = usuarioRepository;
        this.lanceRepository = lanceRepository;
        this.carroRepository = carroRepository;
    }

    public UsuarioResponse cadastrar(CadastroRequest dados) {
        String email = dados.email().trim().toLowerCase();

        if (usuarioRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este e-mail já está cadastrado");
        }

        Usuario usuario = new Usuario();
        usuario.setNome(dados.nome().trim());
        usuario.setEmail(email);
        usuario.setSenha(encoder.encode(dados.senha()));

        return UsuarioResponse.from(usuarioRepository.save(usuario));
    }

    public UsuarioResponse login(LoginRequest dados) {
        String email = dados.email().trim().toLowerCase();

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos"));

        if (!encoder.matches(dados.senha(), usuario.getSenha())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos");
        }

        return UsuarioResponse.from(usuario);
    }

    public UsuarioResponse buscarPorId(Long id) {
        return UsuarioResponse.from(buscarEntidade(id));
    }

    @Transactional
    public UsuarioResponse atualizar(Long id, UsuarioUpdateRequest dados) {
        Usuario usuario = buscarEntidade(id);
        String email = dados.email().trim().toLowerCase();

        // O e-mail não pode estar sendo usado por OUTRO usuário
        if (usuarioRepository.existsByEmailAndIdNot(email, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este e-mail já está em uso por outro usuário");
        }

        usuario.setNome(dados.nome().trim());
        usuario.setEmail(email);

        // Só troca a senha se uma nova senha foi informada
        if (dados.novaSenha() != null && !dados.novaSenha().isBlank()) {
            if (dados.senhaAtual() == null || !encoder.matches(dados.senhaAtual(), usuario.getSenha())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Senha atual incorreta");
            }
            usuario.setSenha(encoder.encode(dados.novaSenha()));
        }

        return UsuarioResponse.from(usuarioRepository.save(usuario));
    }

    public void excluir(Long id) {
        Usuario usuario = buscarEntidade(id);

        // Integridade: não apaga quem tem lances, para não perder o histórico dos leilões
        if (lanceRepository.existsByUsuarioId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Não é possível excluir a conta: você já participou de leilões");
        }

        if (carroRepository.existsByVendedorId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Exclua seus anúncios antes de excluir a conta");
}

        usuarioRepository.delete(usuario);
    }

    private Usuario buscarEntidade(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }
}