package org.example.euroinflationmap.controller;

import org.example.euroinflationmap.model.InflationMap;
import org.example.euroinflationmap.repository.InflationRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inflation")
@CrossOrigin("*")
public class InflationController {

    private final InflationRepository inflationRepository;

    public InflationController(InflationRepository inflationRepository) {
        this.inflationRepository = inflationRepository;
    }

    @GetMapping
    public List<InflationMap> getInflationData(@RequestParam String period) {
        return inflationRepository.findByTimePeriod(period);
    }
}
