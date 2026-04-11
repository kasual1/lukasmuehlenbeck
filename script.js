const scrollArea = document.getElementById('scrollArea');
const scrollTrack = document.getElementById('scrollTrack');
const scrollThumb = document.getElementById('scrollThumb');
const menuItemsContainer = document.getElementById('menuItems');

const COLLAPSE_DELAY = 1500;

// State Machine
let isDragging = false;
let isHovering = false;
let isScrolling = false;
let scrollTimer = null;

// 1. Generate Content
for (let i = 1; i <= 89; i++) {
    const div = document.createElement('div');
    div.className = 'image-item';
    div.innerHTML = `
        <div class="image-wrapper"><img data-src="https://assets.lukasmuehlenbeck.com/wasserhahn_${i}.webp" alt="Photo ${i}" loading="lazy"></div>
    `;
    menuItemsContainer.appendChild(div);
}

// 1b. Intersection Observer for lazy image loading
const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const img = entry.target;
            img.onload = () => img.classList.add('loaded');
            img.src = img.dataset.src;
            observer.unobserve(img);
        }
    });
}, {
    root: scrollArea,
    rootMargin: '200px 0px'
});

menuItemsContainer.querySelectorAll('img[data-src]').forEach(img => {
    imageObserver.observe(img);
});

// 2. Logic Robustness: State Sync
function updateUIState() {
    if (isDragging || isHovering || isScrolling) {
        scrollArea.classList.add('scrollbar-active');
    } else {
        scrollArea.classList.remove('scrollbar-active');
    }
}

function setScrollingActive() {
    isScrolling = true;
    updateUIState();
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
        isScrolling = false;
        updateUIState();
    }, COLLAPSE_DELAY);
}

// 3. Scroll & Resize Events
function updateThumbPosition() {
    const scrollPercent = scrollArea.scrollTop / (scrollArea.scrollHeight - scrollArea.clientHeight);
    const trackHeight = scrollTrack.clientHeight;
    const thumbHeight = Math.max(120, (scrollArea.clientHeight / scrollArea.scrollHeight) * trackHeight);

    scrollThumb.style.height = `${thumbHeight}px`;
    const maxScroll = trackHeight - thumbHeight;
    const thumbPosition = scrollPercent * maxScroll;
    scrollThumb.style.transform = `translateY(${thumbPosition}px)`;
}

scrollArea.addEventListener('scroll', () => {
    updateThumbPosition();
    setScrollingActive();
});

// 4. Track Interaction Events (Mouse)
scrollTrack.addEventListener('mouseenter', () => {
    isHovering = true;
    updateUIState();
});

scrollTrack.addEventListener('mouseleave', () => {
    isHovering = false;
    updateUIState();
});

// 5. Drag Logic (The core "Grab")
let startY = 0;
let startScrollTop = 0;

function startDrag(e) {
    isDragging = true;
    startY = e.clientY || e.touches[0].clientY;
    startScrollTop = scrollArea.scrollTop;
    updateUIState();

    document.addEventListener('mousemove', onDrag);
    document.addEventListener('touchmove', onTouchDrag, { passive: false });
    document.addEventListener('mouseup', stopDrag);
    document.addEventListener('touchend', stopDrag);
    document.body.style.userSelect = 'none';
}

function onTouchDrag(e) {
    e.preventDefault();
    onDrag(e.touches[0]);
}

function onDrag(e) {
    if (!isDragging) return;
    const deltaY = e.clientY - startY;
    const trackHeight = scrollTrack.clientHeight;
    const thumbHeight = scrollThumb.clientHeight;
    const maxTrackScroll = trackHeight - thumbHeight;
    const contentMaxScroll = scrollArea.scrollHeight - scrollArea.clientHeight;
    const scrollRatio = contentMaxScroll / maxTrackScroll;

    // Bypass scroll-behavior: smooth for instant drag response
    scrollArea.style.scrollBehavior = 'auto';
    scrollArea.scrollTop = startScrollTop + (deltaY * scrollRatio);
}

function stopDrag() {
    isDragging = false;
    scrollArea.style.scrollBehavior = 'smooth';
    document.removeEventListener('mousemove', onDrag);
    document.removeEventListener('touchmove', onTouchDrag);
    document.body.style.userSelect = '';
    updateUIState();
}

scrollThumb.addEventListener('mousedown', startDrag);
scrollThumb.addEventListener('touchstart', startDrag, { passive: false });

// Initial Layout
window.addEventListener('resize', updateThumbPosition);
updateThumbPosition();