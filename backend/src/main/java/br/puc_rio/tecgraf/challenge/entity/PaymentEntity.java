package br.puc_rio.tecgraf.challenge.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Embeddable
@Entity
@Table(name = "payment")
public class PaymentEntity {

    @EmbeddedId
    private PaymentId id;

    @Column(name = "payment", nullable = false, precision = 12, scale = 2)
    private BigDecimal payment;

    protected PaymentEntity() {
    }

    public PaymentEntity(PaymentId id, BigDecimal payment) {
        this.id = id;
        this.payment = payment;
    }

    public PaymentId getId() {
        return id;
    }

    public BigDecimal getPayment() {
        return payment;
    }

    public void setPayment(BigDecimal payment) {
        this.payment = payment;
    }
}
