package fr.coworkia.backend.controller;

import fr.coworkia.backend.entity.Workstation;
import fr.coworkia.backend.service.WorkstationService;
import org.springframework.web.bind.annotation.*;

import org.springframework.format.annotation.DateTimeFormat;
import java.time.LocalDateTime;

import java.util.List;


@RestController
@RequestMapping("/api/workstations")
@CrossOrigin(origins = "http://localhost:4200")
public class WorkstationController {

    private final WorkstationService workstationService;

    public WorkstationController(WorkstationService workstationService) {
        this.workstationService = workstationService;
    }

    @GetMapping
    public List<Workstation> getAllWorkstations() {
        return workstationService.getAllWorkstations();
    }

    @GetMapping("/{id}")
    public Workstation getWorkstationById(@PathVariable Long id) {
        return workstationService.getWorkstationById(id);
    }

    @GetMapping("/zone/{zoneId}")
    public List<Workstation> getWorkstationsByZone(
            @PathVariable Long zoneId) {
        return workstationService.getWorkstationsByZone(zoneId);
    }
    @GetMapping("/available")
    public List<Workstation> getAvailableWorkstations(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime startAt,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime endAt) {

        return workstationService.getAvailableWorkstations(
                startAt,
                endAt
        );
    }
}