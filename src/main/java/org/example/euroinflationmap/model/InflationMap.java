package org.example.euroinflationmap.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;
import org.locationtech.jts.geom.Geometry;

@Entity
@Table(name = "v_inflation_map") // Proveri da li se View u bazi zove ovako ili v_inflacija_mapa
@Data
public class InflationMap {
    @Id
    private Long gid;

    @Column(name = "nuts_id")
    private String nutsId;

    @Column(name = "country")
    private String country;

    @Column(name = "time_period")
    private String timePeriod;

    @Column(name = "inflation_rate")
    private Double inflationRate;

    @JsonIgnore // Ovo sprečava Jackson-a da "pukne" (uklanja Error 500)
    @Column(columnDefinition = "geometry")
    private Geometry geom;

    @JsonProperty("geometryText") // Ovo će se videti u brauzeru kao običan tekst
    public String getGeometryText() {
        return (geom != null) ? geom.toString() : null;
    }
}
