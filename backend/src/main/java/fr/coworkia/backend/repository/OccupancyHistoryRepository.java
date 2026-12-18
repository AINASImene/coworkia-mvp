package fr.coworkia.backend.repository;

import fr.coworkia.backend.entity.OccupancyHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OccupancyHistoryRepository
        extends JpaRepository<OccupancyHistory, Long> {

    List<OccupancyHistory> findByWorkstationIdOrderByEventAtDesc(
            Long workstationId
    );
    List<OccupancyHistory> findByReservation_User_IdOrderByEventAtDesc(Long userId);
}