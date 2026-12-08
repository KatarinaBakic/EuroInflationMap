# EuroInflationMap

Web GIS aplikacija za prikaz **stopa inflacije u evropskim državama** na interaktivnoj karti. Podaci o inflaciji potiču iz **Eurostat-a** (HICP – harmonizovani indeks potrošačkih cena, godišnja stopa promene), a granice država iz zvaničnog skupa **NUTS 2024**.

Aplikacija omogućava pregled inflacije po periodima, prostorno filtriranje država, izmenu podataka direktno na karti i statistički prikaz u tabeli.

## Tehnologije

**Backend**
- Java 21, **Spring Boot 4**
- Spring Data JPA, JdbcTemplate, **Hibernate Spatial**
- REST API

**Baza i GIS**
- **PostgreSQL** + **PostGIS**: prostorni podaci i upiti
- **GeoServer**: objavljivanje WMS slojeva

**Frontend**
- **Leaflet**: interaktivna karta
- Leaflet.draw: crtanje poligona na karti
- Wicket: konverzija WKT ↔ GeoJSON
- JavaScript, HTML, CSS, Font Awesome

## Funkcionalnosti

**Karta**
- tematski prikaz država obojenih prema stopi inflacije, sa legendom
- izbor vremenskog perioda
- podloge: OpenStreetMap, Natural Earth, topografska karta
- dodatni slojevi sa GeoServer-a: NUTS 2 regioni, glavni gradovi, urbana područja, luke

**Prostorni filteri (PostGIS)**
- države u trenutno vidljivom delu karte (`ST_Intersects`, `ST_MakeEnvelope`)
- države u zadatom poluprečniku od izabrane tačke na karti (`ST_DWithin`)
- države sa inflacijom iznad zadatog praga

**Izmena podataka**
- izmena i brisanje stope inflacije za državu, kroz modalni prozor
- dodavanje nove države crtanjem poligona na karti (geometrija se šalje kao WKT)

**Statistika**
- tabelarni prikaz podataka za izabrani period
- sortiranje po kolonama i pretraga
- sažetak (prosek, minimum, maksimum)

**Ostalo**
- dvojezični interfejs: srpski i engleski

## Arhitektura

```
 ┌────────────────────────────┐        ┌──────────────────────┐
 │  Frontend (Leaflet, JS)    │──WMS──►│  GeoServer :8081     │
 │  index.html, stats.html    │        │  workspace:          │
 └─────────────┬──────────────┘        │  gis_projekat        │
               │ REST (JSON)           └──────────┬───────────┘
               ▼                                  │
 ┌────────────────────────────┐                   │
 │  Spring Boot :8080         │                   │
 │  Controller → Service →    │                   │
 │  Repository (JPA + JDBC)   │                   │
 └─────────────┬──────────────┘                   │
               ▼                                  ▼
 ┌───────────────────────────────────────────────────────┐
 │        PostgreSQL + PostGIS – baza eurostat_gis       │
 └───────────────────────────────────────────────────────┘
```

## Baza podataka

Baza: `eurostat_gis` (PostgreSQL sa ekstenzijom PostGIS)

| Objekat | Opis |
|---|---|
| `nuts_rg_20m_2024_4326` | granice NUTS regiona (Eurostat GISCO, 2024, EPSG:4326) |
| `hicp_inflacija` | podaci o inflaciji (Eurostat HICP, `unit = RCH_A`, `coicop18 = TOTAL`) |
| `v_inflation_map` | pogled koji spaja inflaciju sa geometrijom država; koristi ga REST API |
| `v_inflation_param` | parametarski SQL View u GeoServer-u (po periodu), objavljen kao WMS sloj |

## REST API

Osnovna putanja: `http://localhost:8080/api/inflation`

| Metoda | Putanja | Parametri | Opis |
|---|---|---|---|
| GET | `/` | `period` | inflacija svih država za period |
| GET | `/periods` | – | lista dostupnih perioda |
| GET | `/bbox` | `period, minX, minY, maxX, maxY` | države u zadatom pravougaoniku |
| GET | `/radius` | `period, lat, lon, radiusKm` | države u poluprečniku od tačke |
| GET | `/above-threshold` | `period, threshold` | države sa inflacijom iznad praga |
| POST | `/add-inflation` | JSON: `country, inflation_rate, period` | izmena ili dodavanje stope inflacije |
| POST | `/add-country` | JSON: `nuts_id, country, inflation_rate, period, wkt` | dodavanje nove države sa geometrijom |
| DELETE | `/delete-inflation` | `country, period` | brisanje podatka o inflaciji |

## Pokretanje

### Preduslovi
- Java 21
- PostgreSQL sa ekstenzijom PostGIS
- GeoServer (port `8081`)

### 1. Baza podataka
1. Napraviti bazu `eurostat_gis`.
2. Uključiti PostGIS:

```sql
CREATE EXTENSION postgis;
```

3. Učitati podatke prema odeljku **Priprema podataka**.
4. Napraviti pogled `v_inflation_map`, koji spaja inflaciju sa granicama država:

```sql
CREATE VIEW v_inflation_map AS
SELECT n.gid, n.nuts_id, n.name_latn AS country,
       h.time_period, h.obs_value AS inflation_rate, n.geom
FROM nuts_rg_20m_2024_4326 n
JOIN hicp_inflacija h ON h.geo = n.nuts_id
WHERE n.levl_code = 0
  AND h.unit = 'RCH_A'
  AND h.coicop18 = 'TOTAL';
```

### 2. GeoServer
1. Napraviti workspace **`gis_projekat`**.
2. Dodati PostGIS izvor podataka (store) koji se povezuje na bazu `eurostat_gis`.
3. Napraviti sloj **`v_inflation_param`** kao parametarski SQL View (*Layers → Add a new layer → Configure new SQL view*), sa parametrom `time_period`:

```sql
SELECT gid, nuts_id, country, time_period, inflation_rate, geom
FROM v_inflation_map
WHERE time_period = '%time_period%'
```

4. Objaviti ostale slojeve: `nuts2_regions`, `capitals_europe`, `natural_earth_3857`, `TOPO-WMS`, `ne_10m_urban_areas_3857`, `ne_10m_ports_3857`.

### 3. Podešavanje aplikacije
U `src/main/resources/application.properties` upisati podatke za bazu:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/eurostat_gis
spring.datasource.username=postgres
spring.datasource.password=VASA_LOZINKA
```

### 4. Pokretanje
```bash
./mvnw spring-boot:run
```

Aplikacija je dostupna na:
- karta: **http://localhost:8080/index.html**
- statistika: **http://localhost:8080/stats.html**

## Priprema podataka

Baza se puni javno dostupnim podacima Eurostat-a.

**Granice država (GISCO)**
1. Sa stranice [GISCO – NUTS](https://ec.europa.eu/eurostat/web/gisco/geodata/statistical-units/territorial-units-statistics) preuzeti NUTS 2024, razmera **1:20 Million**, projekcija **EPSG:4326**, format **SHP** (regioni, `RG`).
2. Uvesti fajl `NUTS_RG_20M_2024_4326.shp` u tabelu `nuts_rg_20m_2024_4326`, na primer pomoću QGIS-a (*DB Manager → Import Layer*) ili komandom:

```bash
shp2pgsql -s 4326 -I NUTS_RG_20M_2024_4326.shp public.nuts_rg_20m_2024_4326 | psql -d eurostat_gis
```

**Inflacija (HICP)**
1. U Eurostat bazi podataka otvoriti skup **HICP – monthly data (annual rate of change)**, iz grupe *Harmonised index of consumer prices (HICP) – ECOICOP ver. 2*.
2. Filtrirati: `unit = RCH_A` (godišnja stopa promene) i `coicop18 = TOTAL` (ukupan indeks), a zatim preuzeti podatke kao **CSV**.
3. Uvesti CSV u tabelu `hicp_inflacija`, sa kolonama `geo`, `geo_desc`, `time_period`, `obs_value`, `unit`, `coicop18`.

Kodovi država u podacima o inflaciji (`geo`) odgovaraju kodovima `nuts_id` na nivou 0, pa pogled `v_inflation_map` spaja ove dve tabele.

## Izvori podataka
- [Eurostat – HICP (stope inflacije)](https://ec.europa.eu/eurostat/web/hicp)
- [Eurostat GISCO – NUTS granice](https://ec.europa.eu/eurostat/web/gisco/geodata/statistical-units/territorial-units-statistics)
- [Natural Earth](https://www.naturalearthdata.com/)

## Autor

**Katarina Bakić** – [github.com/KatarinaBakic](https://github.com/KatarinaBakic)
