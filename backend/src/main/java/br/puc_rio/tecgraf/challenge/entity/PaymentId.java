package br.puc_rio.tecgraf.challenge.entity;

import java.math.BigDecimal;
import java.util.Objects;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class PaymentId {

    @Column(name = "id_employee", precision = 11, scale = 0)
    private BigDecimal employeeSocialNumber;

    @Column(name = "month")
    private Short month;

    @Column(name = "year")
    private Short year;

    protected PaymentId() {
    }

    public PaymentId(
            BigDecimal employeeSocialNumber,
            Short month,
            Short year) {
        this.employeeSocialNumber = employeeSocialNumber;
        this.month = month;
        this.year = year;
    }

    public BigDecimal getEmployeeSocialNumber() {
        return employeeSocialNumber;
    }

    public Short getMonth() {
        return month;
    }

    public Short getYear() {
        return year;
    }

    @Override
    public boolean equals(Object object) {
        if (this == object) return true;
        if (!(object instanceof PaymentId other)) return false;

        return Objects.equals(employeeSocialNumber, other.employeeSocialNumber)
                && Objects.equals(month, other.month)
                && Objects.equals(year, other.year);
    }

    @Override
    public int hashCode() {
        return Objects.hash(employeeSocialNumber, month, year);
    }
}
