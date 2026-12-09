package br.puc_rio.tecgraf.challenge.entity;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Embeddable
@Entity
@Table(name = "attendance")
public class AttendanceEntity {

    @EmbeddedId
    private AttendanceId id;

    protected AttendanceEntity() {
    }

    public AttendanceEntity(AttendanceId id) {
        this.id = id;
    }

    public AttendanceId getId() {
        return id;
    }
}
