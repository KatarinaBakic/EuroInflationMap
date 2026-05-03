package org.example.euroinflationmap.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;
import org.locationtech.jts.geom.Geometry;

@Entity
@Table(name = "v_inflation_map")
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

    @JsonIgnore
    @Column(columnDefinition = "geometry")
    private Geometry geom;

    @Transient
    private String geometryText;

    @JsonProperty("geometryText")
    public String getGeometryText() {
        return (geom != null) ? geom.toString() : null;
    }

    public Long getGid() {
        return gid;
    }

    public void setGid(Long gid) {
        this.gid = gid;
    }

    public void setGeometryText(String geometryText) {
        this.geometryText = geometryText;
    }

    public Geometry getGeom() {
        return geom;
    }

    public void setGeom(Geometry geom) {
        this.geom = geom;
    }

    public Double getInflationRate() {
        return inflationRate;
    }

    public void setInflationRate(Double inflationRate) {
        this.inflationRate = inflationRate;
    }

    public String getTimePeriod() {
        return timePeriod;
    }

    public void setTimePeriod(String timePeriod) {
        this.timePeriod = timePeriod;
    }

    public String getNutsId() {
        return nutsId;
    }

    public void setNutsId(String nutsId) {
        this.nutsId = nutsId;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }
}
