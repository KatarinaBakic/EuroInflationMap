const GEOSERVER_URL = 'http://localhost:8081/geoserver/gis_projekat/wms';
const API_URL       = 'http://localhost:8080/api/inflation';

const map = L.map('map').setView([54.5260, 15.2551], 4);
var countryClicked = false;
var vectorLayer       = null;
var wmsLayer          = null;

var osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
});

var naturalEarthLayer = L.tileLayer.wms(GEOSERVER_URL, {
    layers: 'gis_projekat:natural_earth_3857',
    format: 'image/png',
    transparent: false,
    version: '1.1.1',
    opacity: 1.0
});

var topoRaster = L.tileLayer.wms(GEOSERVER_URL, {
    layers: 'gis_projekat:TOPO-WMS',
    format: 'image/png',
    transparent: true,
    version: '1.1.1',
    attribution: '&copy; Mundialis via GeoServer',
    opacity: 0.8
});

naturalEarthLayer.addTo(map);
naturalEarthLayer.setZIndex(0);

var capitalsLayer = L.tileLayer.wms(GEOSERVER_URL, {
    layers: 'gis_projekat:capitals_europe',
    format: 'image/png',
    transparent: true,
    version: '1.1.1',
    opacity: 0.9
})
capitalsLayer.setZIndex(3);

var nuts2Layer = L.tileLayer.wms(GEOSERVER_URL, {
    layers: 'gis_projekat:nuts2_regions',
    format: 'image/png',
    transparent: true,
    version: '1.1.1',
    opacity: 0.7
}).addTo(map);

var urbanLayer = L.tileLayer.wms(GEOSERVER_URL, {
    layers: 'gis_projekat:ne_10m_urban_areas_3857',
    format: 'image/png',
    transparent: true,
    version: '1.1.1',
    opacity: 0.7
})

var portsLayer = L.tileLayer.wms(GEOSERVER_URL, {
    layers: 'gis_projekat:ne_10m_ports_3857',
    format: 'image/png',
    transparent: true,
    version: '1.1.1',
    opacity: 0.9
});

//portsLayer.setZIndex(1000);

var baseMaps = {
    "OpenStreetMap": osmLayer,
    "Natural Earth (GeoTIFF)": naturalEarthLayer,
    "Topo (WMS)": topoRaster
};

var overlayMaps = {
    "Glavni gradovi": capitalsLayer,
    "NUTS 2 regije": nuts2Layer,
    "Urbane oblasti": urbanLayer,
    "Luke": portsLayer
};

capitalsLayer.on('add', function() { this.setZIndex(10); });
nuts2Layer.on('add', function() { this.setZIndex(10); });
urbanLayer.on('add', function() { this.setZIndex(10); });
portsLayer.on('add', function() { this.setZIndex(1000); });

L.control.layers(baseMaps, overlayMaps).addTo(map);

function getColor(d) {
    return d > 2.0  ? '#800026' :
           d > 1.0  ? '#BD0026' :
           d > 0.5  ? '#E31A1C' :
           d > 0.0  ? '#FC4E2A' :
           d > -1.0 ? '#FED976' :
                      '#1a9850';
}

function updateWmsLayer(period) {
    if (wmsLayer) map.removeLayer(wmsLayer);
    wmsLayer = L.tileLayer.wms(GEOSERVER_URL, {
        layers: 'gis_projekat:v_inflation_param',
        format: 'image/png',
        transparent: true,
        version: '1.1.1',
        opacity: 0.3,
        viewparams: 'time_period:' + period,
        interactive: false
    });
    wmsLayer.setZIndex(2);
}

function drawCountries(data) {
    console.log("drawCountries pozvan, broj podataka:", data.length);
    drawnItems.clearLayers();
    if (vectorLayer) {
        vectorLayer.clearLayers();
        map.removeLayer(vectorLayer);
        vectorLayer = null;
    }
    const wkt = new Wkt.Wkt();
    const layerGroup = L.layerGroup();

    data.forEach((item) => {
        if (!item.geometryText) return;
        try {
            wkt.read(item.geometryText);
            L.geoJSON(wkt.toJson(), {
                style: {
                    fillColor: getColor(item.inflation_rate),
                    weight: 2,
                    color: 'white',
                    fillOpacity: 0.7
                },
                onEachFeature: function(feature, layer) {
                    layer.on({
                        mouseover: function(e) {
                            const box = document.getElementById('info-box');
                            box.style.display = 'block';
                            box.innerHTML = `<strong>${item.country}</strong><br>
                                            Period: ${item.time_period}<br>
                                            Inflacija: <strong>${item.inflation_rate}%</strong>`;
                            layer.setStyle({ weight: 3, color: '#333' });
                        },
                        mouseout: function(e) {
                            document.getElementById('info-box').style.display = 'none';
                            layer.setStyle({ weight: 2, color: 'white' });
                        },
                        click: function(e) {
                            if (radiusFilterActive) {
                                return;
                            }
                            countryClicked = true;
                            L.DomEvent.stopPropagation(e);
                            openUpdateModal(item.country, item.inflation_rate);
                        }
                    });
                }
            }).addTo(layerGroup);
            console.log("Broj nacrtanih država:", layerGroup.getLayers().length);
        } catch (err) {
            console.error('Greška kod države: ' + item.country, err);
        }
    });

    layerGroup.addTo(map);
    vectorLayer = layerGroup;

    if (map.hasLayer(portsLayer)) portsLayer.setZIndex(1000);
    if (map.hasLayer(urbanLayer)) urbanLayer.setZIndex(1000);
    if (map.hasLayer(capitalsLayer)) capitalsLayer.setZIndex(1000);
    if (map.hasLayer(nuts2Layer)) nuts2Layer.setZIndex(1000);
}

function loadData(url) {
    fetch(url)
        .then(r => r.json())
        .then(data => drawCountries(data))
        .catch(err => console.error('Greška:', err));
}

function getCurrentPeriod() {
    return document.getElementById('periodSelect').value;
}

function applyFilters() {
    const period = getCurrentPeriod();
    const threshold = document.getElementById('thresholdInput').value;
    updateWmsLayer(period);
    loadData(`${API_URL}/above-threshold?period=${period}&threshold=${threshold}`);
}

function resetFilters() {
    document.getElementById('thresholdInput').value = '0';
    const period = getCurrentPeriod();
    updateWmsLayer(period);
    loadData(`${API_URL}?period=${period}`);
}

function filterByCurrentBbox() {
    const period = getCurrentPeriod();
    const bounds = map.getBounds();
    loadData(`${API_URL}/bbox?period=${period}&minX=${bounds.getWest()}&minY=${bounds.getSouth()}&maxX=${bounds.getEast()}&maxY=${bounds.getNorth()}`);
}

function sendUpdate(country, rate) {
    const period = getCurrentPeriod();
    fetch(`${API_URL}/add-inflation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country, inflation_rate: parseFloat(rate), period })
    })
        .then(res => res.text())
        .then(msg => {
            loadData(`${API_URL}?period=${period}`);
        })
        .catch(err => console.error('Greška pri slanju:', err));
}

var radiusFilterActive = false;




function enableRadiusFilter() {
    radiusFilterActive = true;
    document.getElementById('radiusBtn').style.background = '#e74c3c';
    document.getElementById('radiusBtn').textContent = 'Klikni na mapu... (ESC za otkazivanje)';

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') disableRadiusFilter();
    });
}

function disableRadiusFilter() {
    radiusFilterActive = false;
    document.getElementById('radiusBtn').style.background = '';
    document.getElementById('radiusBtn').textContent = 'Filter po radijusu';
}

function resetRadius() {
    if (window.radiusCircle) {
        map.removeLayer(window.radiusCircle);
        window.radiusCircle = null;
    }
    document.getElementById('resetRadiusBtn').style.display = 'none';

    const period = getCurrentPeriod();
    loadData(`${API_URL}?period=${period}`);
}

map.on('click', function(e) {
    if (radiusFilterActive) {
        var radiusKm = prompt("Unesite radijus u km:");
        if (radiusKm && !isNaN(radiusKm)) {
            var lat    = e.latlng.lat;
            var lon    = e.latlng.lng;
            var period = getCurrentPeriod();

            if (window.radiusCircle) {
                map.removeLayer(window.radiusCircle);
            }
            window.radiusCircle = L.circle([lat, lon], {
                radius: radiusKm * 1000,
                color: 'blue',
                fillColor: '#30f',
                fillOpacity: 0.1
            }).addTo(map);

            document.getElementById('resetRadiusBtn').style.display = 'inline-block';

            loadData(`/api/inflation/radius?period=${period}&lat=${lat}&lon=${lon}&radiusKm=${radiusKm}`);
        }
        disableRadiusFilter();
        return;
    }

    if (countryClicked || isDrawing) {
        countryClicked = false;
        return;
    }
    var countryName = prompt('Kliknuli ste na praznu oblast. Unesite naziv države:');
    if (countryName) {
        var inflationValue = prompt('Unesite stopu inflacije za: ' + countryName);
        if (inflationValue) sendUpdate(countryName, inflationValue);
    }
});

const legend = L.control({position: 'bottomright'});
legend.onAdd = function(map) {
    const div = L.DomUtil.create('div', 'info legend');
    const grades = [-2, 0, 0.5, 1.0, 2.0];
    const labels = ['-2% i manje', '0% - 0.5%', '0.5% - 1%', '1% - 2%', '2% i više'];
    div.innerHTML = '<strong>Inflacija (%)</strong><br><br>';
    for (let i = 0; i < grades.length; i++) {
        div.innerHTML +=
            '<div style="display:flex; align-items:center; margin-bottom:4px;">' +
            '<i style="background:' + getColor(grades[i] + 0.1) + '; ' +
            'width:18px; height:18px; display:inline-block; ' +
            'margin-right:8px; opacity:0.7; flex-shrink:0;"></i>' +
            '<span>' + labels[i] + '</span>' +
            '</div>';
    }
    return div;
};
legend.addTo(map);

fetch(`${API_URL}/periods`)
    .then(r => r.json())
    .then(periods => {
        const select = document.getElementById('periodSelect');
        periods.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p;
            opt.text = p;
            if (p === '2026-03') opt.selected = true;
            select.appendChild(opt);
        });
        select.addEventListener('change', function() {
            updateWmsLayer(this.value);
            loadData(`${API_URL}?period=${this.value}`);
        });
        loadData(`${API_URL}?period=2026-03`);
        updateWmsLayer('2026-03');
        drawnItems.clearLayers();
    });

var isDrawing = false;
map.on('draw:drawstart', function() {
    isDrawing = true;
});

map.on('draw:drawstop', function() {
    isDrawing = false;
});

var drawnItems = new L.FeatureGroup().addTo(map);

var drawControl = new L.Control.Draw({
    draw: {
        polygon: true,
        polyline: false,
        rectangle: false,
        circle: false,
        marker: false,
        circlemarker: false
    },
    edit: {
        featureGroup: drawnItems,
        edit: false,
        remove: false
    }
});
map.addControl(drawControl);

map.on(L.Draw.Event.CREATED, function(e) {
    var layer = e.layer;
    drawnItems.addLayer(layer);

    var geojson     = layer.toGeoJSON();
    var coordinates = geojson.geometry.coordinates;

    var countryName= prompt("Unesite naziv nove države:");
    if (!countryName) return;

    var inflationValue= prompt("Unesite stopu inflacije za: " + countryName);
    if (!inflationValue) return;

    var nutsId= prompt("Unesite NUTS ID (npr. RS za Srbiju):");
    if (!nutsId) return;

    var period = getCurrentPeriod();
    var wkt= geojsonToWkt(coordinates);

    sendNewCountry(nutsId, countryName, inflationValue, period, wkt);
});

function geojsonToWkt(coordinates) {
    var coords = coordinates[0].map(c => c[0] + ' ' + c[1]).join(', ');
    return 'MULTIPOLYGON(((' + coords + ')))';
}

function sendNewCountry(nutsId, country, rate, period, wkt) {
    fetch(`${API_URL}/add-country`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            nuts_id: nutsId,
            country: country,
            inflation_rate: parseFloat(rate),
            period: period,
            wkt: wkt
        })
    })
        .then(res => res.text())
        .then(msg => {
            alert(msg);
            loadData(`${API_URL}?period=${period}`);
        })
        .catch(err => console.error('Greška:', err));
}

function submitDeleteInflation() {
    var country = currentCountry;
    if (confirm('Da li ste sigurni da želite da obrišete podatke za: ' + country + '?')) {
        closeUpdateModal();
        deleteInflation(country);
    }
}

function deleteInflation(country) {
    const period = getCurrentPeriod();
    fetch(`${API_URL}/delete-inflation?country=${encodeURIComponent(country)}&period=${period}`, {
        method: 'DELETE'
    })
        .then(res => res.text())
        .then(msg => {
          //  alert(msg);
            loadData(`${API_URL}?period=${period}`);
        })
        .catch(err => console.error('Greška pri brisanju:', err));
}

var currentCountry = null;

function openUpdateModal(country, currentRate) {
    currentCountry = country;
    console.log("Opening modal for:", country, currentRate);
    document.getElementById('updateModalTitle').textContent =  'Izmena inflacije za: ' + country;
    document.getElementById('modalInflationRate').value = currentRate;
    document.getElementById('updateInflationModal').classList.add('active');
}

function closeUpdateModal() {
    currentCountry = null;
    document.getElementById('modalInflationRate').value = '';
    document.getElementById('updateInflationModal').classList.remove('active');
}

function submitUpdateInflation() {
    var rate = document.getElementById('modalInflationRate').value;
    if (!rate) {
        alert('Molimo unesite stopu inflacije!');
        return;
    }
    var country = currentCountry;

    closeUpdateModal();
    sendUpdate(country, rate);
}