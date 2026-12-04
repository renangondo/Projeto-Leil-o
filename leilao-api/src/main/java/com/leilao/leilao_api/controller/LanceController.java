package com.leilao.leilao_api.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.leilao.leilao_api.dto.LanceRequest;
import com.leilao.leilao_api.dto.LanceResponse;
import com.leilao.leilao_api.service.LanceService;

import jakarta.validation.Valid;
@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/carros/{carroId}/lances")
public class LanceController {

    private final LanceService lanceService;

    public LanceController(LanceService lanceService) {
        this.lanceService = lanceService;
    }

    @GetMapping
    public List<LanceResponse> listar(@PathVariable Long carroId) {
        return lanceService.listarPorCarro(carroId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LanceResponse darLance(@PathVariable Long carroId, @RequestBody @Valid LanceRequest dados) {
        return lanceService.darLance(carroId, dados);
    }
}