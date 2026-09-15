const translations = {
    en: {
        backToMap: 'Back to map',
        title: 'Euro Inflation Statistics',
        search: 'Search:',
        placeholder: 'Country name...',
        sortBy: 'Sort by:',
        countryName: 'Country name',
        inflationRate: 'Inflation rate',
        ascending: 'Ascending ↑',
        descending: 'Descending ↓',
        apply: 'Apply',
        countries: 'Countries',
        avgInflation: 'Avg inflation',
        maxInflation: 'Max inflation',
        minInflation: 'Min inflation',
        noData: 'No data for this period',
        loading: 'Loading data...',
        thRateLabel: 'Inflation rate',
        thNutsLabel: 'NUTS ID',
        thVizLabel: 'Visualization',
        thCountryLabel : 'Country',
        searchLabelPeriod: 'Period:',
        searchLabelCountry: 'Country name:'

    },
    sr: {
        backToMap: 'Nazad na mapu',
        title: 'Statistika inflacije',
        search: 'Pretraga:',
        searchLabelPeriod: 'Period:',
        searchLabelCountry: 'Naziv drzave:',
        placeholder: 'Naziv drzave...',
        sortBy: 'Sortiraj po:',
        countryName: 'Naziv drzave',
        inflationRate: 'Stopa inflacije',
        ascending: 'Rastuce ↑',
        descending: 'Opadajuce ↓',
        apply: 'Primeni',
        countries: 'Broj drzava',
        avgInflation: 'Prosecna inflacija',
        maxInflation: 'Najvisa inflacija',
        minInflation: 'Najniza inflacija',
        noData: 'Nema podataka za ovaj period',
        loading: 'Ucitavanje...',
        thRateLabel: 'Stopa inflacije',
        thNutsLabel: 'Oznaka drave',
        thVizLabel : 'Vizuelizacija',
        thCountryLabel: 'Drzava'
    }
};

var currentLang = 'en';

function switchLanguage(lang) {
    currentLang = lang;
    const t = translations[lang];

    document.getElementById('backLink').textContent           = t.backToMap;
    document.getElementById('pageTitle').textContent          = t.title;
    document.getElementById('searchLabelPeriod').textContent  = t.searchLabelPeriod;
    document.getElementById('searchLabelCountry').textContent = t.searchLabelCountry;
    document.getElementById('searchInput').placeholder        = t.placeholder;
    document.getElementById('sortLabel').textContent          = t.sortBy;
    document.getElementById('optCountry').textContent         = t.countryName;
    document.getElementById('optInflation').textContent       = t.inflationRate;
    document.getElementById('optAsc').textContent             = t.ascending;
    document.getElementById('optDesc').textContent            = t.descending;
    document.getElementById('applyBtn').textContent           = t.apply;
    document.getElementById('labelCountries').textContent     = t.countries;
    document.getElementById('labelAvg').textContent           = t.avgInflation;
    document.getElementById('labelMax').textContent           = t.maxInflation;
    document.getElementById('labelMin').textContent           = t.minInflation;
    document.getElementById('thRate').textContent             = t.thRateLabel;
    document.getElementById('thNuts').textContent             = t.thNutsLabel;
    document.getElementById('thCountry').textContent          = t.thCountryLabel;
    document.getElementById('thViz').textContent              = t.thVizLabel;

    document.getElementById('btnEn').style.fontWeight = lang === 'en' ? 'bold' : 'normal';
    document.getElementById('btnSr').style.fontWeight = lang === 'sr' ? 'bold' : 'normal';

    const search   = document.getElementById('searchInput').value.toLowerCase();
    const filtered = allData.filter(d => d.country.toLowerCase().includes(search));
    renderTable(filtered);
}