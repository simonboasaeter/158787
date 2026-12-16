import { loadComponent } from "./load-components.js";
import { species } from "./species.js";

// State variables
let selectedSpecies = "all";
const favouriteSpecies = [];
const currentPage = document.body.dataset.page;

// Filtering
function filterSpecies(type) {
  if (type === "all") {
    return species;
  }

  return species.filter((fish) => fish.type === type);
}

function setSelectedSpecies(type) {
  selectedSpecies = type;

  const buttons = document.querySelectorAll(".homepage__filter-button");

  buttons.forEach((button) => {
    button.classList.toggle("selected", button.dataset.type === type);
  });

  const filteredSpecies = filterSpecies(selectedSpecies);
  renderSpecies(filteredSpecies);
}

// Favourites
function toggleFavourite(title) {
  const index = favouriteSpecies.indexOf(title);

  if (index === -1) {
    favouriteSpecies.push(title);
  } else {
    favouriteSpecies.splice(index, 1);
  }
}

function getFavouriteIcon(title) {
  return favouriteSpecies.includes(title) ? "♥" : "♡";
}

// Rendering
function createSpeciesCard(fish) {
  const card = document.createElement("article");
  card.classList.add("card");

  card.innerHTML = `
    <img
      class="card__image"
      src="${fish.image}"
      alt="${fish.title}"
    />

    <button type="button" class="card__favourite">
      ${getFavouriteIcon(fish.title)}
    </button>

    <div class="card__content">
      <div>
        <h2 class="card__title">${fish.title}</h2>
        <p class="card__scientific-name">${fish.latinTitle}</p>
      </div>

      <span class="badge badge--${fish.type}">
        ${translateSpeciesType(fish.type)}
      </span>
    </div>
  `;

  const favouriteButton = card.querySelector(".card__favourite");

  favouriteButton.addEventListener("click", () => {
    toggleFavourite(fish.title);
    updateFavouriteButton();
  });

  return card;
}

function updateFavouriteButton() {
  const isFavourite = favouriteSpecies.includes(fish.title);

  favouriteButton.classList.toggle("card__favourite--active", isFavourite);
  favouriteButton.textContent = getFavouriteIcon(fish.title);
}

function renderSpecies(speciesList) {
  const cardsContainer = document.getElementById("cards-container");

  cardsContainer.innerHTML = "";

  speciesList.forEach((fish) => {
    const card = createSpeciesCard(fish);
    cardsContainer.appendChild(card);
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

// Determine the current page and initialize components accordingly

async function initialize() {
  await Promise.all([
    loadComponent("#header", "./src/components/header.html"),
    loadComponent("#footer", "./src/components/footer.html"),
  ]);

  if (currentPage === "homepage") {
    initializeFilterButtons();
    setSelectedSpecies(selectedSpecies);
  }

  if (currentPage === "favourites") {
    renderFavourites();
  }
}

initialize().catch(console.error);
