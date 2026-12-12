import { loadComponent } from "./load-components.js";

async function initialize() {
  await Promise.all([
    loadComponent("#header", "./src/components/header.html"),
    loadComponent("#app", "./src/pages/homepage.html"),
    loadComponent("#footer", "./src/components/footer.html"),
  ]);
}

initialize().catch(console.error);
