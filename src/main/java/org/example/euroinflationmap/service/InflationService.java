package org.example.euroinflationmap.service;

import org.example.euroinflationmap.repository.InflationJdbcRepository;
import org.example.euroinflationmap.repository.InflationProjection;
import org.example.euroinflationmap.repository.InflationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InflationService {

    private final InflationRepository inflationRepository;
    private final InflationJdbcRepository jdbcRepository;

    public InflationService(InflationRepository inflationRepository, InflationJdbcRepository jdbcRepository) {
        this.inflationRepository = inflationRepository;
        this.jdbcRepository      = jdbcRepository;
    }

    public List<InflationProjection> getInflationData(String period) {
        return inflationRepository.findInflationDataRaw(period);
    }

    public List<InflationProjection> getByBbox(String period, double minX, double minY, double maxX, double maxY) {
        return inflationRepository.findInflationDataByBbox(period, minX, minY, maxX, maxY);
    }

    public List<InflationProjection> getAboveThreshold(String period, double threshold) {
        return inflationRepository.findInflationAboveThreshold(period, threshold);
    }

    public List<String> getAllPeriods() {
        return inflationRepository.findAllPeriods();
    }

    public String updateInflation(String country, Double rate, String period) {

        List<String> nutsIds = jdbcRepository.findNutsIdByName(country);
        if (nutsIds.isEmpty()) {
            return "Država nije pronađena: " + country;
        }

        String nutsId = nutsIds.get(0);
        int rows = jdbcRepository.updateInflation(nutsId, rate, period);
        if (rows > 0) {
            return "Uspešno ažurirana: " + country + " za period: " + period;
        } else {
            jdbcRepository.insertInflation(nutsId, country, period, rate);

            return "Kreiran novi zapis: " + country + " za period: " + period;
        }
    }

    public String addNewCountry(String nutsId, String country, Double rate, String period, String wkt) {
        int count = jdbcRepository.countNutsById(nutsId);
        if (count == 0) {
            jdbcRepository.insertNutsRegion(nutsId, country, wkt);
        }
        jdbcRepository.insertInflationWithConflict(nutsId, country, period, rate);

        return "Uspešno dodata nova država: " + country;
    }
}
