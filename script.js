document.addEventListener('DOMContentLoaded', () => {
    const app = document.getElementById('app');
    const menuLinks = [...document.querySelectorAll('nav [data-page]')];

    const hashToFile = {
        '#home': 'pages/home.html',
        '#about': 'pages/portfolio.html',
        '#contacts': 'pages/contact.html'
    };
    const fileToHash = Object.fromEntries(
        Object.entries(hashToFile).map(([hash, file]) => [file, hash])
    );

    let currentIndex = menuLinks.findIndex(
        link => link.dataset.page === (hashToFile[location.hash] || localStorage.getItem('currentPage') || 'pages/home.html')
    );
    if (currentIndex === -1) currentIndex = 0;

    // ============ ДАННЫЕ ============
    const cardsData = [
        {
            img: "assets/main-page.png",
            title: "Тег новые",
            text: "На этом сайте я сделал форму обратной связи на главном экране и на втором экране имеется блок портфолио",
            category: "new",
            images: [
                "assets/main-page.png",
                "assets/port-page.png",
                "assets/contact-page.png"
            ]
        },
        {
            img: "assets/main-page.png",
            title: "Тег новые",
            text: "На этом сайте я сделал форму обратной связи на главном экране и на втором экране имеется блок портфолио",
            category: "new",
            images: [
                "assets/main-page.png",
                "assets/port-page.png",
                "assets/contact-page.png"
            ]
        },
        {
            img: "assets/main-page.png",
            title: "Тег популярные",
            text: "На этом сайте я сделал форму обратной связи на главном экране и на втором экране имеется блок портфолио",
            category: "popular",
            images: [
                "assets/main-page.png",
                "assets/port-page.png",
                "assets/contact-page.png"
            ]
        },
        {
            img: "assets/main-page.png",
            title: "Тег популярные",
            text: "На этом сайте я сделал форму обратной связи на главном экране и на втором экране имеется блок портфолио",
            category: "popular",
            images: [
                "assets/main-page.png",
                "assets/port-page.png",
                "assets/contact-page.png"
            ]
        },
        
    ];
    let currentFilter = 'all';

    // ============ РЕНДЕР КАРТОЧЕК ============
    function renderGrid() {
        const grid = document.getElementById('grid');
        if (!grid) return;

        const visible = currentFilter === 'all'
            ? cardsData
            : cardsData.filter(i => i.category === currentFilter);

        grid.innerHTML = visible.map(item => `
            <div class="card">
                <img src="${item.img}" alt="${item.title}" loading="lazy">
                <div class="card-body">
                    <h3>${item.title}</h3>
                    <p>${item.text}</p>
                </div>
            </div>`).join("");
    }

    // ============ ФИЛЬТРЫ ============
    function initFilters() {
        const buttons = document.querySelectorAll('.filters .tab-but');
        buttons.forEach(btn => btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderGrid();
        }));
    }

    // ============ МОДАЛЬНОЕ ОКНО + ГАЛЕРЕЯ ============
    const modal = document.getElementById('modal');

    let galleryImages = [];
    let galleryIndex = 0;

    function updateGalleryUI() {
        const counter = document.getElementById('gallery-counter');
        const prevBtn = document.getElementById('gallery-prev');
        const nextBtn = document.getElementById('gallery-next');

        if (counter) {
            counter.textContent = galleryImages.length > 1
                ? `${galleryIndex + 1} / ${galleryImages.length}`
                : '';
        }

        const single = galleryImages.length <= 1;
        prevBtn?.classList.toggle('is-hidden', single);
        nextBtn?.classList.toggle('is-hidden', single);
    }

    function showSlide(index) {
        const gallery = document.getElementById('modal-gallery');
        if (!gallery || !galleryImages.length) return;

        galleryIndex = (index + galleryImages.length) % galleryImages.length;
        gallery.scrollTo({ left: gallery.clientWidth * galleryIndex, behavior: 'smooth' });
        updateGalleryUI();
    }

    function openModal(item) {
        if (!modal) return;

        const gallery = document.getElementById('modal-gallery');
        const title   = document.getElementById('modal-title');
        const text    = document.getElementById('modal-text');
        if (!gallery || !title || !text) return;

        galleryImages = (item.images && item.images.length) ? item.images : [item.img];
        galleryIndex = 0;

        gallery.innerHTML = galleryImages.map(src => `
            <img src="${src}" alt="${item.title}" loading="lazy">
        `).join("");

        gallery.scrollLeft = 0;
        requestAnimationFrame(updateGalleryUI);

        title.textContent = item.title;
        text.textContent = item.text;

        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function initModal() {
        if (!modal) return;

        modal.querySelectorAll('[data-close], .modal-bg').forEach(el => {
            el.addEventListener('click', closeModal);
        });

        document.getElementById('gallery-prev')?.addEventListener('click', () => showSlide(galleryIndex - 1));
        document.getElementById('gallery-next')?.addEventListener('click', () => showSlide(galleryIndex + 1));

        document.addEventListener('keydown', e => {
            if (!modal.classList.contains('is-open')) return;
            if (e.key === 'Escape') closeModal();
            if (e.key === 'ArrowLeft')  showSlide(galleryIndex - 1);
            if (e.key === 'ArrowRight') showSlide(galleryIndex + 1);
        });

        const gallery = document.getElementById('modal-gallery');
        if (gallery) {
            let scrollTimeout;
            gallery.addEventListener('scroll', () => {
                clearTimeout(scrollTimeout);
                scrollTimeout = setTimeout(() => {
                    if (!gallery.clientWidth) return;
                    galleryIndex = Math.round(gallery.scrollLeft / gallery.clientWidth);
                    updateGalleryUI();
                }, 80);
            });
        }

        document.addEventListener('click', e => {
            const card = e.target.closest('#grid .card');
            if (!card) return;
            const index = [...card.parentElement.children].indexOf(card);
            const visible = currentFilter === 'all'
                ? cardsData
                : cardsData.filter(i => i.category === currentFilter);
            if (visible[index]) openModal(visible[index]);
        });
    }

    // ============ НАВИГАЦИЯ ============
    function setActiveButton(file) {
        menuLinks.forEach(link => link.classList.toggle('active', link.dataset.page === file));
    }

    function runScripts(container) {
        container.querySelectorAll('script').forEach(old => {
            const s = document.createElement('script');
            [...old.attributes].forEach(a => s.setAttribute(a.name, a.value));
            s.textContent = old.textContent;
            old.replaceWith(s);
        });
    }

    function remember(file) {
        localStorage.setItem('currentPage', file);
        const hash = fileToHash[file];
        if (hash) history.replaceState(null, '', hash);
    }

    async function loadPage(file, direction = 'left') {
        const out = direction === 'left' ? 'page-out-left' : 'page-out-right';
        const inn = direction === 'left' ? 'page-in-left' : 'page-in-right';

        setActiveButton(file);
        app.classList.add(out);
        await new Promise(r => setTimeout(r, 350));

        try {
            const res = await fetch(file);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            app.innerHTML = await res.text();
            runScripts(app);
            if (file !== 'pages/portfolio.html') currentFilter = 'all';
            renderGrid();
            initFilters();
        } catch (err) {
            app.innerHTML = '<p>Не удалось загрузить страницу.</p>';
        }

        app.classList.remove(out);
        app.classList.add(inn);
        void app.offsetWidth;
        app.classList.remove(inn);
        app.classList.add('page-in-active');
        setTimeout(() => app.classList.remove('page-in-active'), 400);
    }

    function navigateTo(file, index) {
        if (index === currentIndex) return;
        remember(file);
        const direction = index > currentIndex ? 'left' : 'right';
        currentIndex = index;
        loadPage(file, direction);
    }

    // ============ МЕНЮ ============
    menuLinks.forEach((link, index) => {
        link.addEventListener('click', e => {
            e.preventDefault();
            navigateTo(link.dataset.page, index);
        });
    });

    const logo = document.getElementById('logo');
    if (logo) {
        logo.addEventListener('click', e => {
            e.preventDefault();
            const homeIndex = menuLinks.findIndex(l => l.dataset.page === 'pages/home.html');
            if (homeIndex !== -1) navigateTo('pages/home.html', homeIndex);
        });
    }

    window.addEventListener('hashchange', () => {
        const file = hashToFile[location.hash];
        if (!file) return;
        const index = menuLinks.findIndex(l => l.dataset.page === file);
        if (index !== -1) navigateTo(file, index);
    });

    // ============ СТАРТ ============
    loadPage(menuLinks[currentIndex].dataset.page, 'left');
    initModal();
});