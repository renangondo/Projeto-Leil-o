package com.leilao.leilao_api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.leilao.leilao_api.dto.UsuarioResponse;
import com.leilao.leilao_api.dto.UsuarioUpdateRequest;
import com.leilao.leilao_api.service.UsuarioService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping("/me")
    public UsuarioResponse meusDados(@AuthenticationPrincipal Jwt jwt) {
        return usuarioService.buscarPorId(idDoToken(jwt));
    }

    @PutMapping("/me")
    public UsuarioResponse atualizar(@AuthenticationPrincipal Jwt jwt,
                                     @RequestBody @Valid UsuarioUpdateRequest dados) {
        return usuarioService.atualizar(idDoToken(jwt), dados);
    }

    @DeleteMapping("/me")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@AuthenticationPrincipal Jwt jwt) {
        usuarioService.excluir(idDoToken(jwt));
    }

    private Long idDoToken(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}