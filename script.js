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
const items = [
    { name: 'Classic Burger', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=400&fit=crop' },
    { name: 'Crispy Fries', img: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=400&fit=crop' },
    { name: 'Strawberry Shake', img: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&h=400&fit=crop' },
    { name: 'Garden Salad', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop' },
    { name: 'Glazed Donut', img: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=400&h=400&fit=crop' },
    { name: 'Fresh Coffee', img: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&h=400&fit=crop' },
    { name: 'Chicken Nuggets', img: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400&h=400&fit=crop' },
    { name: 'Iced Tea', img: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=400&fit=crop' }
];

const fullMenu = Array.from({ length: 100 }, () => items).flat();
fullMenu.forEach((item) => {
    const div = document.createElement('div');
    div.className = 'image-item';
    div.innerHTML = `
        <div class="image-wrapper"><img src="${item.img}" alt="${item.name}" loading="lazy"></div>
    `;
    menuItemsContainer.appendChild(div);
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