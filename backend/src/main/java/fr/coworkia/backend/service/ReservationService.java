package fr.coworkia.backend.service;

import fr.coworkia.backend.entity.Reservation;
import fr.coworkia.backend.entity.User;
import fr.coworkia.backend.entity.Workstation;
import fr.coworkia.backend.repository.ReservationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final UserService userService;
    private final WorkstationService workstationService;
    private final OccupancyHistoryService occupancyHistoryService;

    public ReservationService(
            ReservationRepository reservationRepository,
            UserService userService,
            WorkstationService workstationService,
            OccupancyHistoryService occupancyHistoryService) {

        this.reservationRepository = reservationRepository;
        this.userService = userService;
        this.workstationService = workstationService;
        this.occupancyHistoryService = occupancyHistoryService;
    }

    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }

    public Reservation getReservationById(Long id) {
        return reservationRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Réservation introuvable"
                        )
                );
    }

    public List<Reservation> getReservationsByUser(Long userId) {
        return reservationRepository.findByUserId(userId);
    }


    public List<Reservation> getCurrentReservations() {

        LocalDateTime now = LocalDateTime.now();

        return reservationRepository.findAll()
                .stream()
                .filter(r -> "CONFIRMED".equals(r.getStatus()))
                .filter(r -> !now.isBefore(r.getStartAt()))
                .filter(r -> now.isBefore(r.getEndAt()))
                .toList();
    }

    public List<Reservation> getActiveReservations() {

        LocalDateTime now = LocalDateTime.now();

        return reservationRepository.findAll()
                .stream()
                .filter(r -> "CONFIRMED".equals(r.getStatus()))
                .filter(r -> now.isBefore(r.getEndAt()))
                .toList();
    }


    @Transactional
    public Reservation createReservation(
            Long userId,
            Long workstationId,
            LocalDateTime startAt,
            LocalDateTime endAt) {

        if (startAt == null || endAt == null ||
                !endAt.isAfter(startAt)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Dates de réservation invalides"
            );
        }

        if (!startAt.isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La réservation doit commencer dans le futur"
            );
        }

        User user = userService.getUserById(userId);

        if (!Boolean.TRUE.equals(user.getEnabled())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Utilisateur désactivé"
            );
        }

        Workstation workstation =
                workstationService.getWorkstationById(workstationId);

        if (!"AVAILABLE".equals(workstation.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Poste indisponible"
            );
        }

        boolean hasConflict =
                reservationRepository
                        .existsByWorkstationIdAndStatusAndStartAtLessThanAndEndAtGreaterThan(
                                workstationId,
                                "CONFIRMED",
                                endAt,
                                startAt
                        );

        if (hasConflict) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ce poste est déjà réservé sur cette période"
            );
        }

        Reservation reservation = new Reservation();

        reservation.setUser(user);
        reservation.setWorkstation(workstation);
        reservation.setStartAt(startAt);
        reservation.setEndAt(endAt);
        reservation.setStatus("CONFIRMED");

        Reservation savedReservation =
                reservationRepository.save(reservation);

        occupancyHistoryService.recordEvent(
                workstation,
                savedReservation,
                "RESERVED"
        );

        return savedReservation;
    }

    @Transactional
    public Reservation cancelReservation(
            Long reservationId,
            Long authenticatedUserId) {

        Reservation reservation = getReservationById(reservationId);

        if (!reservation.getUser().getId().equals(authenticatedUserId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Vous ne pouvez pas annuler la réservation d'un autre utilisateur"
            );
        }

        if (!"CONFIRMED".equals(reservation.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cette réservation ne peut pas être annulée"
            );
        }

        reservation.setStatus("CANCELLED");

        Reservation savedReservation =
                reservationRepository.save(reservation);

        occupancyHistoryService.recordEvent(
                reservation.getWorkstation(),
                savedReservation,
                "CANCELLED"
        );

        return savedReservation;
    }
    public List<Reservation> getCurrentReservationsByUser(Long userId) {

        LocalDateTime now = LocalDateTime.now();

        return reservationRepository.findByUserId(userId)
                .stream()
                .filter(r -> "CONFIRMED".equals(r.getStatus()))
                .filter(r -> !now.isBefore(r.getStartAt()))
                .filter(r -> now.isBefore(r.getEndAt()))
                .toList();
    }
}