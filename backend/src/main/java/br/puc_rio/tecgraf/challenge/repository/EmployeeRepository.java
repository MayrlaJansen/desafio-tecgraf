package br.puc_rio.tecgraf.challenge.repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import br.puc_rio.tecgraf.challenge.entity.EmployeeEntity;

import org.springframework.data.jpa.repository.Query;

public interface EmployeeRepository
        extends JpaRepository<EmployeeEntity, BigDecimal> {

    Optional<EmployeeEntity> findBySocialNumber(BigDecimal socialNumber);

    List<EmployeeEntity> findByActiveTrue();

    boolean existsBySocialNumber(BigDecimal socialNumber);

    @Query("""
                SELECT e.address
                FROM EmployeeEntity e
                WHERE e.active = true
                  AND e.address IS NOT NULL
            """)
    List<String> findActiveEmployeeAddresses();

    List<EmployeeEntity> findBySocialNumberIn(
            List<BigDecimal> socialNumbers);
}
