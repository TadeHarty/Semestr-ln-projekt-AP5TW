// --- KONFIGURACE ---
// Dokumentace API: https://rickandmortyapi.com/documentation
const API_URL = "https://rickandmortyapi.com/api/character/?name=";

const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resultsList = document.getElementById('resultsList');
const favoritesList = document.getElementById('favoritesList');
const favoritesSection = document.getElementById('favoritesSection');

// Nacitam data z LocalStorage, klic jsem pojmenoval 'rmFavorites'
let favorites = JSON.parse(localStorage.getItem('rmFavorites')) || [];

// --- HLAVNÍ FUNKCE ---

async function searchCharacters() {
    const name = searchInput.value.trim();

    if (name === "") {
        alert("Musíš zadat jméno postavy!");
        return;
    }

    try {
        // Volam API
        const response = await fetch(API_URL + name);

        // Rick and Morty API vraci status 404, kdyz postavu nenajde
        // Takze musim zkontrolovat response.ok
        if (!response.ok) {
            resultsList.innerHTML = `<p class="placeholder-text">Postava "${name}" v této dimenzi neexistuje.</p>`;
            return;
        }

        const data = await response.json();
        
        // Data jsou schovana pod klicem 'results'
        console.log("Nalezeno:", data.results);
        renderCharacters(data.results);

    } catch (error) {
        console.error("Chyba:", error);
        resultsList.innerHTML = "<p class='placeholder-text'>Chyba při komunikaci s portálem (API).</p>";
    }
}

// Vykreslovani karet
function renderCharacters(characters) {
    resultsList.innerHTML = "";

    characters.forEach(char => {
        const card = document.createElement('div');
        card.classList.add('char-card');

        // Rozliseni barvy tecky podle statusu (Alive/Dead/unknown)
        let statusColor = 'grey';
        if (char.status === 'Alive') statusColor = 'alive';
        if (char.status === 'Dead') statusColor = 'dead';

        card.innerHTML = `
            <img src="${char.image}" alt="${char.name}">
            <div class="char-info">
                <h3>${char.name}</h3>
                <div class="status">
                    <span class="status-dot ${statusColor}"></span>
                    ${char.status} - ${char.species}
                </div>
                <p>Původ: ${char.origin.name}</p>
                <button class="btn-fav" onclick="addToFavorites('${char.id}', '${char.name.replace(/'/g, "\\'")}', '${char.image}', '${char.status}')">
                   ➕ Do týmu
                </button>
            </div>
        `;
        resultsList.appendChild(card);
    });
}

// Pridani do oblibenych
function addToFavorites(id, name, image, status) {
    // API vraci ID jako cislo, takze porovnavam volne (==) nebo prevedu na string
    const exists = favorites.some(char => char.id == id);

    if (exists) {
        alert("Tuhle postavu už máš v týmu!");
        return;
    }

    favorites.push({ id, name, image, status });
    updateStorage();
    renderFavorites();
}

// Odebrani z oblibenych
function removeFromFavorites(id) {
    favorites = favorites.filter(char => char.id != id);
    updateStorage();
    renderFavorites();
}

function updateStorage() {
    localStorage.setItem('rmFavorites', JSON.stringify(favorites));
}

// Vykresleni sekce oblibenych
function renderFavorites() {
    if (favorites.length === 0) {
        favoritesSection.classList.add('hidden');
        return;
    }

    favoritesSection.classList.remove('hidden');
    favoritesList.innerHTML = "";

    favorites.forEach(char => {
        const card = document.createElement('div');
        card.classList.add('char-card');
        
        // Znova barva tecky, i v oblibenych
        let statusColor = 'grey';
        if (char.status === 'Alive') statusColor = 'alive';
        if (char.status === 'Dead') statusColor = 'dead';

        card.innerHTML = `
            <img src="${char.image}" alt="${char.name}">
            <div class="char-info">
                <h3>${char.name}</h3>
                <div class="status">
                     <span class="status-dot ${statusColor}"></span>
                     ${char.status}
                </div>
                <button class="btn-delete" onclick="removeFromFavorites('${char.id}')">
                   ❌ Vyhodit
                </button>
            </div>
        `;
        favoritesList.appendChild(card);
    });
}

// Eventy
searchBtn.addEventListener('click', searchCharacters);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchCharacters();
});

// Inicializace
renderFavorites();