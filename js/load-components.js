export async function loadComponent(selector, path) {
  const element = document.querySelector(selector);

  if (!element) {
    return;
  }

  const response = await fetch(path);

  if (!response.ok) {
    return;
  }

  element.innerHTML = await response.text();
}
