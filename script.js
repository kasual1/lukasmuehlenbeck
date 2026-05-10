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
const gridImages = [];

for (let i = 1; i <= 100; i++) {
    const div = document.createElement('div');
    div.className = 'image-item';
    div.innerHTML = `
        <div class="image-wrapper"><img data-src="./images/artworks/100X/100X_${i}.webp" alt="100X ${i}" loading="lazy"></div>
    `;
    const img = div.querySelector('img');
    gridImages.push(img);
    div.addEventListener('click', () => openDetail(i));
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

// Persist scroll position for custom scroll container
window.addEventListener('beforeunload', () => {
    sessionStorage.setItem('scrollAreaTop', scrollArea.scrollTop);
});

const savedScroll = sessionStorage.getItem('scrollAreaTop');
if (savedScroll !== null) {
    sessionStorage.removeItem('scrollAreaTop');
    requestAnimationFrame(() => {
        scrollArea.style.scrollBehavior = 'auto';
        scrollArea.scrollTop = parseInt(savedScroll, 10);
        scrollArea.style.scrollBehavior = '';
    });
}

// 6. Detail View (View Transition API)

let activeDetailIndex = null;

function applyDOMSwapToDetail(index) {
    const img = gridImages[index - 1];

    scrollArea.classList.add('detail-active');

    const detail = document.createElement('div');
    detail.className = 'detail-view';
    detail.id = 'detailView';

    const backWrapper = document.createElement('div');
    backWrapper.className = 'detail-back-wrapper';

    const back = document.createElement('a');
    back.className = 'detail-back';
    back.href = '#';
    back.textContent = 'Zurück';
    back.addEventListener('click', (e) => {
        e.preventDefault();
        closeDetail();
    });
    
    backWrapper.appendChild(back);

    const detailImg = document.createElement('img');
    detailImg.className = 'detail-image';
    detailImg.src = `./images/artworks/100X/100X_${index}.webp`;
    detailImg.alt = `100X ${index}`;

    const info = document.createElement('div');
    info.className = 'detail-info';

    const row1 = document.createElement('div');
    row1.className = 'detail-info-row';
    const titleSpan = document.createElement('span');
    titleSpan.textContent = 'Schwarzkreuz, 2026';
    row1.appendChild(titleSpan);

    const row2 = document.createElement('div');
    row2.className = 'detail-info-row';
    const editionSpan = document.createElement('span');
    editionSpan.textContent = `${index}/100`;
    row2.appendChild(editionSpan);

    info.appendChild(row1);
    info.appendChild(row2);

    const container = document.createElement('div');
    container.className = 'detail-container';
    const buyLink = document.createElement('a');
    buyLink.className = 'detail-buy';
    buyLink.href = '#';
    buyLink.textContent = 'Jetzt kaufen';

    container.appendChild(detailImg);
    container.appendChild(info);
    container.appendChild(buyLink);

    detail.appendChild(backWrapper);
    detail.appendChild(container);
    document.body.appendChild(detail);

    img.style.viewTransitionName = '';
    activeDetailIndex = index;
}

function applyDOMSwapToGrid() {
    const index = activeDetailIndex;
    if (!index) return;

    const img = gridImages[index - 1];
    img.style.viewTransitionName = 'artwork-hero';

    const detail = document.getElementById('detailView');
    if (detail) detail.remove();

    scrollArea.classList.remove('detail-active');
    activeDetailIndex = null;

    // Clear after transition settles
    requestAnimationFrame(() => {
        img.style.viewTransitionName = '';
    });
}

function openDetail(index) {
    if (activeDetailIndex) return;

    history.pushState({ detail: index }, '', `#detail/${index}`);

    if (document.startViewTransition) {
        // Set name before transition so the browser captures the grid image as the old state
        gridImages[index - 1].style.viewTransitionName = 'artwork-hero';
        document.startViewTransition(() => applyDOMSwapToDetail(index));
    } else {
        applyDOMSwapToDetail(index);
    }
}

function closeDetail() {
    if (!activeDetailIndex) return;

    history.back();
}

function performClose() {
    if (!activeDetailIndex) return;

    if (document.startViewTransition) {
        document.startViewTransition(() => applyDOMSwapToGrid());
    } else {
        applyDOMSwapToGrid();
    }
}

// 7. Hash / History Management

window.addEventListener('popstate', () => {
    if (activeDetailIndex) {
        performClose();
    } else {
        const match = location.hash.match(/^#detail\/(\d+)$/);
        if (match) {
            const index = parseInt(match[1], 10);
            if (index >= 1 && index <= 100) {
                applyDOMSwapToDetail(index);
            }
        }
    }
});

// Handle direct load with hash
(function handleInitialHash() {
    const match = location.hash.match(/^#detail\/(\d+)$/);
    if (match) {
        const index = parseInt(match[1], 10);
        if (index >= 1 && index <= 100) {
            // Wait for images to be set up, then show detail without transition
            requestAnimationFrame(() => applyDOMSwapToDetail(index));
        }
    }
})();