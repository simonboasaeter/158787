import { loadComponent } from "./load-components.js";
import { species } from "./species.js";

// State variables
let selectedSpecies = "all";
let favouriteSpecies = [];
const currentPage = document.body.dataset.page;

// Filtering
function filterSpecies(type) {
  if (type === "all") {
    return species;
  }

  return species.filter((fish) => fish.type === type);
}

// Search by Norwegian or scientific name
function searchSpecies(speciesList) {
  const searchInput = document.getElementById("search");
  const searchTerm = searchInput.value.toLowerCase().trim();

  return speciesList.filter((fish) => {
    return (
      fish.title.toLowerCase().includes(searchTerm) ||
      fish.latinTitle.toLowerCase().includes(searchTerm)
    );
  });
}

function setSelectedSpecies(type) {
  selectedSpecies = type;

  const buttons = document.querySelectorAll(".homepage__filter-button");
  const emptyMessage = document.getElementById("empty-message");

  buttons.forEach((button) => {
    button.classList.toggle("selected", button.dataset.type === type);
  });

  const filteredSpecies = filterSpecies(selectedSpecies);
  const searchedSpecies = searchSpecies(filteredSpecies);
  const sortedSpecies = sortSpecies(searchedSpecies);

  if (emptyMessage) {
    emptyMessage.hidden = Boolean(sortedSpecies.length);
  }

  renderSpecies(sortedSpecies);
}

// Sorting
function sortSpecies(speciesList) {
  const sortElement = document.getElementById("sort");

  if (!sortElement) {
    return speciesList;
  }

  const sortOrder = sortElement.value;
  const sortedSpecies = [...speciesList];

  if (sortOrder === "ascending") {
    sortedSpecies.sort((lhs, rhs) => lhs.title.localeCompare(rhs.title, "nb"));
  } else {
    sortedSpecies.sort((lhs, rhs) => rhs.title.localeCompare(lhs.title, "nb"));
  }

  return sortedSpecies;
}

// Favourites
function toggleFavourite(title) {
  const index = favouriteSpecies.indexOf(title);

  if (index === -1) {
    favouriteSpecies.push(title);
  } else {
    favouriteSpecies.splice(index, 1);
  }

  localStorage.setItem("favourites", JSON.stringify(favouriteSpecies));
}

function renderFavourites() {
  const favourites = species.filter((fish) =>
    favouriteSpecies.includes(fish.title),
  );

  const emptyMessage = document.getElementById("empty-message");

  emptyMessage.hidden = favourites.length > 0;

  renderSpecies(favourites);
}

function getFavouriteIcon(title) {
  return favouriteSpecies.includes(title) ? "♥" : "♡";
}

// Rendering
function createSpeciesCard(fish) {
  const card = document.createElement("article");
  card.classList.add("card");

  card.innerHTML = `
  <a class="card__link" href="./specie.html?id=${fish.id}">
    <img
      class="card__image"
      src="${fish.image}"
      alt="Bilde av ${fish.title}"
    />

    <div class="card__content">
      <div>
        <h2 class="card__title">${fish.title}</h2>
        <p class="card__scientific-name">${fish.latinTitle}</p>
      </div>

      <span class="badge badge--${fish.type}">
        ${translateSpeciesType(fish.type)}
      </span>
    </div>
  </a>

  <button type="button" class="card__favourite">
    ${getFavouriteIcon(fish.title)}
  </button>
`;

  const favouriteButton = card.querySelector(".card__favourite");

  updateFavouriteButton(favouriteButton, fish.title);

  favouriteButton.addEventListener("click", () => {
    toggleFavourite(fish.title);

    if (currentPage === "favourites") {
      renderFavourites();
    } else {
      updateFavouriteButton(favouriteButton, fish.title);
    }
  });

  return card;
}

function updateFavouriteButton(button, title) {
  const isFavourite = favouriteSpecies.includes(title);

  button.classList.toggle("card__favourite--active", isFavourite);
  button.textContent = getFavouriteIcon(title);
}

function renderSpecies(speciesList) {
  const cardsContainer = document.getElementById("cards-container");

  cardsContainer.innerHTML = "";

  const sortedSpecies = sortSpecies(speciesList);

  sortedSpecies.forEach((fish) => {
    const card = createSpeciesCard(fish);
    cardsContainer.appendChild(card);
  });
}

// Display the selected species
function renderSpecie() {
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));

  const selectedSpecie = species.find((fish) => fish.id === id);
  const container = document.getElementById("specie-container");

  if (!selectedSpecie) {
    container.innerHTML = "<p>Fant ikke fiskearten.</p>";
    return;
  }

  document.title = selectedSpecie.title;

  container.innerHTML = `
    <article class="specie__details">
      <div class="specie__image-container">
        <img
          class="specie__image"
          src="${selectedSpecie.image}"
          alt="Bilde av ${selectedSpecie.title}"
        />

        <div class="specie__facts"></div>
      </div>

      <div class="specie__information">
        <h1 class="specie__title">
          ${selectedSpecie.title}
        </h1>

        <p class="specie__scientific-name">
          ${selectedSpecie.latinTitle}
        </p>

        <span class="badge badge--${selectedSpecie.type}">
          ${translateSpeciesType(selectedSpecie.type)}
        </span>

        <h2 class="specie__subtitle">Om arten</h2>

        <p class="specie__description">
          ${selectedSpecie.description}
        </p>
      </div>
    </article>
  `;

  renderFacts(selectedSpecie.facts);
}

// Display facts about the selected species
function renderFacts(facts) {
  const factsContainer = document.querySelector(".specie__facts");

  facts.forEach((fact) => {
    const factBox = document.createElement("section");

    factBox.classList.add("specie__fact");

    factBox.innerHTML = `
      <h2 class="specie__fact-title">${fact.title}</h2>
      <p>${fact.text}</p>
    `;

    factsContainer.appendChild(factBox);
  });
}

// Translation
function translateSpeciesType(type) {
  switch (type) {
    case "freshwater":
      return "Ferskvann";
    case "saltwater":
      return "Saltvann";
    default:
      return type;
  }
}

// Event listeners
function initializeFilterButtons() {
  const buttons = document.querySelectorAll(".homepage__filter-button");

  for (const button of buttons) {
    button.addEventListener("click", () => {
      setSelectedSpecies(button.dataset.type);
    });
  }
}

function initializeSorting() {
  const sortSelect = document.getElementById("sort");

  sortSelect.addEventListener("change", () => {
    setSelectedSpecies(selectedSpecies);
  });
}

function initializeSearch() {
  const searchInput = document.getElementById("search");

  searchInput.addEventListener("input", () => {
    setSelectedSpecies(selectedSpecies);
  });
}

// Check local storage for favourite species
function loadSavedData() {
  const savedFavourites = localStorage.getItem("favourites");
  if (savedFavourites) {
    favouriteSpecies = JSON.parse(savedFavourites);
  }
}

// Determine the current page and initialize components accordingly

async function initialize() {
  loadSavedData();

  await Promise.all([
    loadComponent("#header", "./src/components/header.html"),
    loadComponent("#footer", "./src/components/footer.html"),
  ]);

  if (currentPage === "homepage") {
    initializeFilterButtons();
    initializeSorting();
    initializeSearch();
    setSelectedSpecies(selectedSpecies);
  }

  if (currentPage === "favourites") {
    renderFavourites(favouriteSpecies);
  }

  if (currentPage === "specie") {
    renderSpecie();
  }
}

initialize().catch(console.error);
