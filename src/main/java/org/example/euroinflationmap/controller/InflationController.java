package org.example.euroinflationmap.controller;

import org.example.euroinflationmap.repository.InflationProjection;
import org.example.euroinflationmap.repository.InflationRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inflation")
@CrossOrigin("*")
public class InflationController {

    private final InflationRepository inflationRepository;
    private final JdbcTemplate jdbcTemplate;

    public InflationController(InflationRepository inflationRepository, JdbcTemplate jdbcTemplate) {
        this.inflationRepository = inflationRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public List<InflationProjection> getInflationData(@RequestParam String period) {
        return inflationRepository.findInflationDataRaw(period);
    }

    @GetMapping("/bbox")
    public List<InflationProjection> getByBbox(
            @RequestParam String period,
            @RequestParam double minX,
            @RequestParam double minY,
            @RequestParam double maxX,
            @RequestParam double maxY) {
        return inflationRepository.findInflationDataByBbox(period, minX, minY, maxX, maxY);
    }

    @GetMapping("/above-threshold")
    public List<InflationProjection> getAboveThreshold(
            @RequestParam String period,
            @RequestParam double threshold) {
        return inflationRepository.findInflationAboveThreshold(period, threshold);
    }

    @GetMapping("/periods")
    public List<String> getPeriods() {
        return inflationRepository.findAllPeriods();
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

            Double rate = Double.parseDouble(rateObj.toString());

            String findNutsIdSql = "SELECT nuts_id FROM public.nuts_rg_20m_2024_4326 " +
                    "WHERE name_latn = ? AND levl_code = 0";

            List<String> nutsIds = jdbcTemplate.queryForList(findNutsIdSql, String.class, country);

            if (nutsIds.isEmpty()) {
                return ResponseEntity.badRequest().body("Država nije pronađena: " + country);
            }

            String nutsId = nutsIds.get(0);

            String updateSql = "UPDATE public.hicp_inflacija SET obs_value = ? " +
                    "WHERE geo = ? AND time_period = ? " +
                    "AND unit = 'RCH_A' AND coicop18 = 'TOTAL'";
            int rows = jdbcTemplate.update(updateSql, rate, nutsId, period);

            if (rows > 0) {
                return ResponseEntity.ok("Uspešno ažurirana država: " + country + " za period: " + period);
            } else {
                String insertSql = "INSERT INTO public.hicp_inflacija " +
                        "(geo, geo_desc, time_period, obs_value, unit, coicop18) " +
                        "VALUES (?, ?, ?, ?, 'RCH_A', 'TOTAL')";
                jdbcTemplate.update(insertSql, nutsId, country, period, rate);
                return ResponseEntity.ok("Kreiran novi zapis za: " + country + " za period: " + period);
            }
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

            Double rate = Double.parseDouble(rateObj.toString());

            String checkSql = "SELECT COUNT(*) FROM public.nuts_rg_20m_2024_4326 WHERE nuts_id = ?";
            int count = jdbcTemplate.queryForObject(checkSql, Integer.class, nutsId);

            if (count == 0) {
                //unos geometrije
                String insertNutsSql = """
                INSERT INTO public.nuts_rg_20m_2024_4326 
                (nuts_id, name_latn, levl_code, geom)
                VALUES (?, ?, 0, ST_GeomFromText(?, 4326))
                """;
                jdbcTemplate.update(insertNutsSql, nutsId, country, wkt);
            }
            //unos inflacije
            String insertInflSql = """
            INSERT INTO public.hicp_inflacija 
            (geo, geo_desc, time_period, obs_value, unit, coicop18)
            VALUES (?, ?, ?, ?, 'RCH_A', 'TOTAL')
            ON CONFLICT DO NOTHING
            """;
            jdbcTemplate.update(insertInflSql, nutsId, country, period, rate);

            return ResponseEntity.ok("Uspešno dodata nova država: " + country);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Greška: " + e.getMessage());
        }
    }
}
