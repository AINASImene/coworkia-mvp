package fr.coworkia.backend.repository;

import fr.coworkia.backend.entity.Workstation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WorkstationRepository
        extends JpaRepository<Workstation, Long> {

    List<Workstation> findByZoneId(Long zoneId);

    List<Workstation> findByStatus(String status);
}