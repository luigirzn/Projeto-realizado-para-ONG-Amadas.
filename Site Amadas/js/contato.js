const frame = document.querySelector('.frame-parallax');
const img = document.querySelector('.inner-img');

window.addEventListener('scroll', () => {
    const rect = frame.getBoundingClientRect();

    const progresso = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);

    const clamped = Math.max(0, Math.min(1, progresso));

    const movimentar = clamped * 90; // movimento suave ajustável

    img.style.transform = `translateY(-${movimentar}px)`;
});
