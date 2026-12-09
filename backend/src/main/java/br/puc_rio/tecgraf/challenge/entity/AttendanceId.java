package br.puc_rio.tecgraf.challenge.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class AttendanceId {

    @Column(name = "id_employee", precision = 11, scale = 0)
    private BigDecimal employeeSocialNumber;

    @Column(name = "entrance", nullable = false)
    private LocalDateTime entrance;

    protected AttendanceId() {
    }

    public AttendanceId(
            BigDecimal employeeSocialNumber,
            LocalDateTime entrance) {
        this.employeeSocialNumber = employeeSocialNumber;
        this.entrance = entrance;
    }

    public BigDecimal getEmployeeSocialNumber() {
        return employeeSocialNumber;
    }

    public LocalDateTime getEntrance() {
        return entrance;
    }

    @Override
    public boolean equals(Object object) {
        if (this == object) return true;
        if (!(object instanceof AttendanceId other)) return false;

        return Objects.equals(employeeSocialNumber, other.employeeSocialNumber)
                && Objects.equals(entrance, other.entrance);
    }

    @Override
    public int hashCode() {
        return Objects.hash(employeeSocialNumber, entrance);
    }
}
