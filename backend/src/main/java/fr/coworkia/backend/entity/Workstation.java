
package fr.coworkia.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "workstations")
public class Workstation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "zone_id", nullable = false)
    private Zone zone;

    @Column(nullable = false, unique = true, length = 50)
    private String code;

    @Column(nullable = false, length = 30)
    private String status = "AVAILABLE";

    @Column(name = "accessible_pmr", nullable = false)
    private Boolean accessiblePmr = false;

    public Workstation() {}

    public Long getId() {
        return id;
    }

    public Zone getZone() {
        return zone;
    }

    public void setZone(Zone zone) {
        this.zone = zone;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Boolean getAccessiblePmr() {
        return accessiblePmr;
    }

    public void setAccessiblePmr(Boolean accessiblePmr) {
        this.accessiblePmr = accessiblePmr;
    }
}