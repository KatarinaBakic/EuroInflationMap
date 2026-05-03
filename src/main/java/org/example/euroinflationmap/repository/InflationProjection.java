package org.example.euroinflationmap.repository;

public interface InflationProjection {
    Integer getGid();
    String getNuts_id();
    String getCountry();
    String getTime_period();
    Double getInflation_rate();
    String getGeometryText(); //
}
