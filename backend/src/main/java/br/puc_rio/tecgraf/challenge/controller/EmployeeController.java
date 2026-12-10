package br.puc_rio.tecgraf.challenge.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.puc_rio.tecgraf.challenge.dto.EmployeeResponse;
import br.puc_rio.tecgraf.challenge.service.EmployeeService;
import br.puc_rio.tecgraf.challenge.dto.ActiveEmployeeZipCodeResponse;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping
    public ResponseEntity<List<EmployeeResponse>> findAllActive() {

        return ResponseEntity.ok(
                employeeService.findAllActiveResponses());
    }

    @GetMapping("/{cpf}")
    public ResponseEntity<EmployeeResponse> findByCpf(
            @PathVariable String cpf) {

        return ResponseEntity.ok(
                employeeService.findEmployeeResponseByCpf(cpf));
    }

    @GetMapping("/active/zip-codes")
    public ResponseEntity<List<ActiveEmployeeZipCodeResponse>> findActiveZipCodes() {

        return ResponseEntity.ok(
                employeeService.findActiveEmployeeZipCodes());
    }
}
