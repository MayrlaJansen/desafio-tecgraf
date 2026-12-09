package br.puc_rio.tecgraf.challenge.repository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.puc_rio.tecgraf.challenge.entity.PaymentEntity;
import br.puc_rio.tecgraf.challenge.entity.PaymentId;

public interface PaymentRepository
        extends JpaRepository<PaymentEntity, PaymentId> {

    List<PaymentEntity> findByIdEmployeeSocialNumberOrderByIdYearDescIdMonthDesc(
            BigDecimal socialNumber);

    List<PaymentEntity> findByIdMonthAndIdYear(
            Short month,
            Short year
    );

    boolean existsByIdEmployeeSocialNumberAndIdMonthAndIdYear(
            BigDecimal socialNumber,
            Short month,
            Short year
    );
}
