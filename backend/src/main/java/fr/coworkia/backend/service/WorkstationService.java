
package fr.coworkia.backend.service;

import fr.coworkia.backend.entity.Workstation;
import fr.coworkia.backend.repository.WorkstationRepository;
import fr.coworkia.backend.repository.ReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class WorkstationService {

    private final WorkstationRepository workstationRepository;
    private final ReservationRepository reservationRepository;

    public WorkstationService(
            WorkstationRepository workstationRepository,
            ReservationRepository reservationRepository) {
        this.workstationRepository = workstationRepository;
        this.reservationRepository = reservationRepository;
    }

    public List<Workstation> getAllWorkstations() {
        return workstationRepository.findAll();
    }

    public Workstation getWorkstationById(Long id) {
        return workstationRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Poste introuvable"));
    }

    public List<Workstation> getWorkstationsByZone(Long zoneId) {
        return workstationRepository.findByZoneId(zoneId);
    }

    public List<Workstation> getAvailableWorkstations(
            LocalDateTime startAt,
            LocalDateTime endAt) {

        if (startAt == null || endAt == null ||
                !endAt.isAfter(startAt)) {
            throw new RuntimeException(
                    "Dates de recherche invalides");
        }

        return workstationRepository.findByStatus("AVAILABLE")
                .stream()
                .filter(workstation ->
                        !reservationRepository
                                .existsByWorkstationIdAndStatusAndStartAtLessThanAndEndAtGreaterThan(
                                        workstation.getId(),
                                        "CONFIRMED",
                                        endAt,
                                        startAt
                                )
                )
                .toList();
    }
}
