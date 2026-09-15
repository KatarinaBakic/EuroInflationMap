package org.example.euroinflationmap.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class InflationJdbcRepository {

    private final JdbcTemplate jdbcTemplate;

    public InflationJdbcRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<String> findNutsIdByName(String countryName) {
        String sql = "SELECT nuts_id "+
                     "FROM public.nuts_rg_20m_2024_4326 " +
                     "WHERE name_latn = ? AND levl_code = 0";
        return jdbcTemplate.queryForList(sql, String.class, countryName);
    }

    public int updateInflation(String nutsId, Double rate, String period) {
        String sql = "UPDATE public.hicp_inflacija " +
                     "SET obs_value = ? " +
                     "WHERE geo = ? AND time_period = ? " +
                     "AND unit = 'RCH_A' AND coicop18 = 'TOTAL'";
        return jdbcTemplate.update(sql, rate, nutsId, period);
    }

    public void insertInflation(String nutsId, String country,
                                String period, Double rate) {
        String sql = "INSERT INTO public.hicp_inflacija " +
                     "(geo, geo_desc, time_period, obs_value, unit, coicop18) " +
                     "VALUES (?, ?, ?, ?, 'RCH_A', 'TOTAL')";
        jdbcTemplate.update(sql, nutsId, country, period, rate);
    }

    public int countNutsById(String nutsId) {
        String sql = "SELECT COUNT(*)" +
                     "FROM public.nuts_rg_20m_2024_4326 " +
                     "WHERE nuts_id = ?";
        return jdbcTemplate.queryForObject(sql, Integer.class, nutsId);
    }

    public void insertNutsRegion(String nutsId, String country, String wkt) {
        String sql = "INSERT INTO public.nuts_rg_20m_2024_4326 " +
                     "(nuts_id, name_latn, levl_code, geom) " +
                     "VALUES (?, ?, 0, ST_GeomFromText(?, 4326))";
        jdbcTemplate.update(sql, nutsId, country, wkt);
    }

    public void insertInflationWithConflict(String nutsId, String country,
                                            String period, Double rate) {
        String sql = "INSERT INTO public.hicp_inflacija " +
                     "(geo, geo_desc, time_period, obs_value, unit, coicop18) " +
                     "VALUES (?, ?, ?, ?, 'RCH_A', 'TOTAL') " +
                     "ON CONFLICT DO NOTHING";
        jdbcTemplate.update(sql, nutsId, country, period, rate);
    }

    public void deleteInflation(String nutsId, String period) {
        String sql = "DELETE FROM public.hicp_inflacija " +
                     "WHERE geo = ? AND time_period = ? " +
                     "AND unit = 'RCH_A' AND coicop18 = 'TOTAL'";
        jdbcTemplate.update(sql, nutsId, period);
    }
    public void deleteCountry(String nutsId) {
        String sql = "DELETE FROM public.nuts_rg_20m_2024_4326 " +
                     "WHERE nuts_id = ?";
        jdbcTemplate.update(sql, nutsId);
    }
}
