package br.puc_rio.tecgraf.challenge.repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.puc_rio.tecgraf.challenge.entity.AttendanceEntity;
import br.puc_rio.tecgraf.challenge.entity.AttendanceId;

public interface AttendanceRepository
        extends JpaRepository<AttendanceEntity, AttendanceId> {

    List<AttendanceEntity> findByIdEmployeeSocialNumberAndIdEntranceBetween(
            BigDecimal socialNumber,
            LocalDateTime start,
            LocalDateTime end
    );
}
