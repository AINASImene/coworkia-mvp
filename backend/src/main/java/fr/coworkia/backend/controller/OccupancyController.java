
package fr.coworkia.backend.controller;

import fr.coworkia.backend.entity.OccupancyHistory;
import fr.coworkia.backend.entity.Reservation;
import fr.coworkia.backend.service.OccupancyHistoryService;
import fr.coworkia.backend.service.ReservationService;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/occupancy")
@CrossOrigin(origins = "http://localhost:4200")
public class OccupancyController {

    private final ReservationService reservationService;
    private final OccupancyHistoryService occupancyHistoryService;

    public OccupancyController(
            ReservationService reservationService,
            OccupancyHistoryService occupancyHistoryService) {

        this.reservationService = reservationService;
        this.occupancyHistoryService = occupancyHistoryService;
    }

    private Long getAuthenticatedUserId(Jwt jwt) {
        return Long.valueOf(jwt.getClaimAsString("userId"));
    }

    @GetMapping("/current")
    public List<Reservation> getCurrentOccupancy(
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = getAuthenticatedUserId(jwt);

        return reservationService.getCurrentReservationsByUser(userId);
    }

    @GetMapping("/history")
    public List<OccupancyHistory> getMyHistory(
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = getAuthenticatedUserId(jwt);

        return occupancyHistoryService.getHistoryByUser(userId);
    }

    @GetMapping("/history/workstation/{workstationId}")
    public List<OccupancyHistory> getMyHistoryByWorkstation(
            @PathVariable Long workstationId,
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = getAuthenticatedUserId(jwt);

        return occupancyHistoryService.getHistoryByUser(userId)
                .stream()
                .filter(event ->
                        event.getWorkstation() != null
                                && event.getWorkstation().getId().equals(workstationId))
                .toList();
    }
}
