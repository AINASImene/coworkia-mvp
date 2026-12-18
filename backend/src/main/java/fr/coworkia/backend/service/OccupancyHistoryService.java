package fr.coworkia.backend.service;

import fr.coworkia.backend.entity.OccupancyHistory;
import fr.coworkia.backend.entity.Reservation;
import fr.coworkia.backend.entity.Workstation;
import fr.coworkia.backend.repository.OccupancyHistoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OccupancyHistoryService {

    private final OccupancyHistoryRepository occupancyHistoryRepository;

    public OccupancyHistoryService(
            OccupancyHistoryRepository occupancyHistoryRepository) {
        this.occupancyHistoryRepository = occupancyHistoryRepository;
    }

    public List<OccupancyHistory> getAllHistory() {
        return occupancyHistoryRepository.findAll()
                .stream()
                .sorted((a, b) ->
                        b.getEventAt().compareTo(a.getEventAt()))
                .toList();
    }

    public List<OccupancyHistory> getHistoryByWorkstation(
            Long workstationId) {

        return occupancyHistoryRepository
                .findByWorkstationIdOrderByEventAtDesc(workstationId);
    }

    public OccupancyHistory recordEvent(
            Workstation workstation,
            Reservation reservation,
            String eventType) {

        if (!List.of(
                "RESERVED",
                "CANCELLED",
                "OCCUPIED",
                "RELEASED"
        ).contains(eventType)) {
            throw new RuntimeException("Type d'événement invalide");
        }

        OccupancyHistory history = new OccupancyHistory();

        history.setWorkstation(workstation);
        history.setReservation(reservation);
        history.setEventType(eventType);

        return occupancyHistoryRepository.save(history);
    }
    public List<OccupancyHistory> getHistoryByUser(Long userId) {
        return occupancyHistoryRepository
                .findByReservation_User_IdOrderByEventAtDesc(userId);
    }
}