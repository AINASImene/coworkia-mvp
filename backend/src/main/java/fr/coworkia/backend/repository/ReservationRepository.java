package fr.coworkia.backend.repository;

import fr.coworkia.backend.entity.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface ReservationRepository
        extends JpaRepository<Reservation, Long> {

    List<Reservation> findByUserId(Long userId);

    List<Reservation> findByWorkstationId(Long workstationId);

    List<Reservation> findByUserIdAndStatus(
            Long userId,
            String status
    );

    List<Reservation> findByWorkstationIdAndStatus(
            Long workstationId,
            String status
    );

    boolean existsByWorkstationIdAndStatusAndStartAtLessThanAndEndAtGreaterThan(
            Long workstationId,
            String status,
            LocalDateTime endAt,
            LocalDateTime startAt
    );
}