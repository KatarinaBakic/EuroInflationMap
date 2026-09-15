package org.example.euroinflationmap.repository;

import org.example.euroinflationmap.model.InflationMap;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface InflationRepository extends JpaRepository<InflationMap, Long> {
    @Query(value = "" +
            "SELECT gid, nuts_id, country, time_period, inflation_rate, ST_AsText(geom) as geometryText " +
            "FROM v_inflation_map " +
            "WHERE time_period = :period",
            nativeQuery = true)
    List<InflationProjection> findInflationDataRaw(@Param("period") String period);

    @Query(value = """
    SELECT gid, nuts_id, country, time_period, inflation_rate, ST_AsText(geom) as geometryText 
    FROM v_inflation_map 
    WHERE time_period = :period AND ST_Intersects(geom, ST_MakeEnvelope(:minX, :minY, :maxX, :maxY, 4326))
    """, nativeQuery = true)
    List<InflationProjection> findInflationDataByBbox(@Param("period") String period, @Param("minX") double minX, @Param("minY") double minY, @Param("maxX") double maxX,@Param("maxY") double maxY);

    @Query(value = """
    SELECT gid, nuts_id, country, time_period, inflation_rate, ST_AsText(geom) as geometryText
    FROM v_inflation_map
    WHERE time_period = :period AND inflation_rate > :threshold
    """, nativeQuery = true)
    List<InflationProjection> findInflationAboveThreshold(@Param("period") String period, @Param("threshold") double threshold);

    @Query(value = """
    SELECT DISTINCT time_period 
    FROM v_inflation_map 
    ORDER BY time_period
    """, nativeQuery = true)
    List<String> findAllPeriods();

    @Query(value = """
    SELECT gid, nuts_id, country, time_period, inflation_rate, ST_AsText(geom) as geometryText
    FROM v_inflation_map
    WHERE time_period = :period AND ST_DWithin( geom::geography,  ST_MakePoint(:lon, :lat)::geography, :radiusMeters)
    """, nativeQuery = true)
    List<InflationProjection> findInflationDataByRadius(@Param("period") String period, @Param("lat") double lat, @Param("lon") double lon, @Param("radiusMeters") double radiusMeters);
}
