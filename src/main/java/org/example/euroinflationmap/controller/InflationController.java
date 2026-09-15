package org.example.euroinflationmap.controller;

import org.example.euroinflationmap.repository.InflationProjection;
import org.example.euroinflationmap.service.InflationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inflation")
@CrossOrigin("*")

public class InflationController {

    private final InflationService inflationService;

    public InflationController(InflationService inflationService) {
        this.inflationService = inflationService;
    }

    @GetMapping
    public List<InflationProjection> getInflationData(@RequestParam String period) {
        return inflationService.getInflationData(period);
    }

    @GetMapping("/bbox")
    public List<InflationProjection> getByBbox(@RequestParam String period, @RequestParam double minX, @RequestParam double minY, @RequestParam double maxX, @RequestParam double maxY) {
        return inflationService.getByBbox(period, minX, minY, maxX, maxY);
    }

    @GetMapping("/above-threshold")
    public List<InflationProjection> getAboveThreshold(@RequestParam String period, @RequestParam double threshold) {
        return inflationService.getAboveThreshold(period, threshold);
    }

    @GetMapping("/periods")
    public List<String> getPeriods() {
        return inflationService.getAllPeriods();
    }

    @PostMapping("/add-inflation")
    public ResponseEntity<String> addData(@RequestBody Map<String, Object> payload) {
        try {
            String country = (String) payload.get("country");
            Object rateObj = payload.get("inflation_rate");
            String period  = (String) payload.get("period");

            if (country == null || rateObj == null || period == null) {
                return ResponseEntity.badRequest().body("Nedostaju podaci: country, rate ili period!");
            }
            Double rate   = Double.parseDouble(rateObj.toString());
            String result = inflationService.updateInflation(country, rate, period);

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Greška: " + e.getMessage());
        }
    }

    @PostMapping("/add-country")
    public ResponseEntity<String> addCountry(@RequestBody Map<String, Object> payload) {
        try {
            String nutsId  = (String) payload.get("nuts_id");
            String country = (String) payload.get("country");
            Object rateObj = payload.get("inflation_rate");
            String period  = (String) payload.get("period");
            String wkt     = (String) payload.get("wkt");

            if (nutsId == null || country == null || rateObj == null || period == null || wkt == null) {
                return ResponseEntity.badRequest().body("Nedostaju podaci!");
            }

            Double rate   = Double.parseDouble(rateObj.toString());
            String result = inflationService.addNewCountry(nutsId, country, rate, period, wkt);

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Greška: " + e.getMessage());
        }
    }
    @GetMapping("/radius")
    public List<InflationProjection> getByRadius(@RequestParam String period, @RequestParam double lat, @RequestParam double lon, @RequestParam double radiusKm) {
        return inflationService.getByRadius(period, lat, lon, radiusKm);
    }

    @DeleteMapping("/delete-inflation")
    public ResponseEntity<String> deleteInflation(@RequestParam String country, @RequestParam String period) {
        try {
            String result = inflationService.deleteInflation(country, period);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Greška: " + e.getMessage());
        }
    }
}
