document.addEventListener("DOMContentLoaded", function () {
  const track = document.querySelector('.carousel__track');
  const slides = Array.from(track.children);
  const prevButton = document.querySelector('.carousel__button--prev');
  const nextButton = document.querySelector('.carousel__button--next');
  const nav = document.querySelector('.carousel__nav');
  const carousel = document.querySelector('.carousel');

  let currentIndex = 0;
  const slideCount = slides.length;

  let autoplayInterval = 1500;   //Intervalo de cada imagem 
  let timerId = null;

  let touchStartX = 0;
  let touchEndX = 0;
  let moved = false;

  // Cria dots
  slides.forEach((_, idx) => {
    const button = document.createElement('button');
    button.className = 'carousel__dot';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    button.setAttribute('aria-controls', `slide-${idx}`);
    button.addEventListener('click', () => goToSlide(idx));
    nav.appendChild(button);
  });

  // IDs para acessibilidade
  slides.forEach((slide, idx) => {
    slide.id = `slide-${idx}`;
  });

  const dots = Array.from(nav.children);

  // Define a transição padrão 
  track.style.transition = 'transform 0.5s ease-in-out';

  function updateUI() {
    const offset = -currentIndex * 100;
    track.style.transform = `translateX(${offset}%)`;
    dots.forEach((d, i) => d.setAttribute('aria-selected', i === currentIndex ? 'true' : 'false'));
  }

  // Função principal 
  function goToSlide(index) {
    // Cenário 1: Indo do Último para o Primeiro 
    if (index >= slideCount) {
      track.style.transition = 'none'; // Desliga animação
      currentIndex = 0;                // Pula pro zero instantaneamente
      updateUI();
      // Liga a animação de volta logo em seguida
      setTimeout(() => {
        track.style.transition = 'transform 0.5s ease-in-out';
      }, 50);
    } 
    // Cenário 2: Indo do Primeiro para o Último 
    else if (index < 0) {
      track.style.transition = 'none'; // Desliga animação
      currentIndex = slideCount - 1;   // Pula pro último instantaneamente
      updateUI();
      setTimeout(() => {
        track.style.transition = 'transform 0.5s ease-in-out';
      }, 50);
    } 
    // Cenário 3: Navegação normal
    else {
      track.style.transition = 'transform 0.5s ease-in-out';
      currentIndex = index;
      updateUI();
    }
    
    resetAutoplay();
  }

  function nextSlide() { 
    goToSlide(currentIndex + 1); 
  }

  function prevSlide() { 
    goToSlide(currentIndex - 1); 
  }

  nextButton.addEventListener('click', nextSlide);
  prevButton.addEventListener('click', prevSlide);

  // Autoplay
  function startAutoplay() {
    stopAutoplay();
    timerId = setInterval(nextSlide, autoplayInterval);
  }
  function stopAutoplay() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }
  function resetAutoplay() {
    stopAutoplay();
    startAutoplay();
  }

  carousel.addEventListener('mouseenter', stopAutoplay);
  carousel.addEventListener('mouseleave', startAutoplay);
  carousel.addEventListener('focusin', stopAutoplay);
  carousel.addEventListener('focusout', startAutoplay);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft') prevSlide();
  });

  track.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
      moved = false;
      stopAutoplay();
    }
  }, { passive: true });

  track.addEventListener('touchmove', (e) => {
    if (!touchStartX || !e.touches) return;
    touchEndX = e.touches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 10) moved = true;
    if (diff > 40) { touchStartX = 0; nextSlide(); }
    if (diff < -40) { touchStartX = 0; prevSlide(); }
  }, { passive: true });

  track.addEventListener('touchend', () => {
    touchStartX = 0;
    touchEndX = 0;
    setTimeout(() => moved = false, 50);
    startAutoplay();
  });

  let mouseDown = false;
  let startX = 0;
  track.addEventListener('mousedown', (e) => {
    mouseDown = true;
    startX = e.clientX;
    moved = false;
    stopAutoplay();
  });
  track.addEventListener('mousemove', (e) => {
    if (!mouseDown) return;
    const diff = startX - e.clientX;
    if (Math.abs(diff) > 10) moved = true;
  });
  window.addEventListener('mouseup', () => {
    if (mouseDown) {
      mouseDown = false;
      setTimeout(() => moved = false, 50);
      startAutoplay();
    }
  });

  // Intercepta clique nos links
  slides.forEach(slide => {
    const link = slide.querySelector('.carousel__link');
    if (!link) return;
    link.addEventListener('click', (e) => {
      if (moved) {
        e.preventDefault();
      }
    });
  });

  // Inicializa
  updateUI();
  startAutoplay();
});