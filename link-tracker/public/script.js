// Script simples do frontend.
// Mantido separado para facilitar futuras melhorias.

document.addEventListener('DOMContentLoaded', () => {
  const continueButton = document.querySelector('[data-continue-url]');

  if (continueButton) {
    continueButton.addEventListener('click', () => {
      const url = continueButton.getAttribute('data-continue-url');
      window.location.href = url;
    });
  }
});
