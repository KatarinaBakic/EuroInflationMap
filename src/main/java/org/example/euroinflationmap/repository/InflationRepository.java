package org.example.euroinflationmap.repository;

import org.example.euroinflationmap.model.InflationMap;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InflationRepository extends JpaRepository<InflationMap, Long> {
    List<InflationMap> findByTimePeriod(String timePeriod);
}
