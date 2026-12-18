package fr.coworkia.backend.controller;

import fr.coworkia.backend.entity.Reservation;
import fr.coworkia.backend.security.JwtService;
import fr.coworkia.backend.service.ReservationService;
import fr.coworkia.backend.service.UserService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@CrossOrigin(origins = "http://localhost:4200")
public class ReservationController {

    private final ReservationService reservationService;
    private final UserService userService;

    public ReservationController(
            ReservationService reservationService,
            UserService userService) {

        this.reservationService = reservationService;
        this.userService = userService;
    }

    // Réservations de l'utilisateur connecté.
    @GetMapping("/mine")
    public List<Reservation> getMyReservations(
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = Long.parseLong(
                jwt.getClaimAsString("userId")
        );

        return reservationService.getReservationsByUser(userId);
    }

    // Consultation globale : administrateur uniquement.
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Reservation> getAllReservations() {
        return reservationService.getAllReservations();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Reservation getReservationById(@PathVariable Long id) {
        return reservationService.getReservationById(id);
    }

    @GetMapping("/current")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Reservation> getCurrentReservations() {
        return reservationService.getCurrentReservations();
    }

    // Création d'une réservation pour l'utilisateur connecté.
    @PostMapping
    public Reservation createReservation(
            @AuthenticationPrincipal Jwt jwt,

            @RequestParam Long workstationId,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime startAt,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime endAt) {

        Long userId = Long.parseLong(
                jwt.getClaimAsString("userId")
        );

        return reservationService.createReservation(
                userId,
                workstationId,
                startAt,
                endAt
        );
    }

    // Annulation uniquement par le propriétaire.
    @PatchMapping("/{id}/cancel")
    public Reservation cancelReservation(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = Long.parseLong(
                jwt.getClaimAsString("userId")
        );

        return reservationService.cancelReservation(
                id,
                userId
        );
    }
}