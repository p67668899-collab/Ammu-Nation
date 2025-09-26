// Inicializar AOS
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!prefersReducedMotion.matches) {
    AOS.init({
        duration: 800,
        once: true,
        offset: 100
    });
} else if (AOS && typeof AOS.init === 'function') {
    AOS.init({ disable: true });
}

// Inicializar Particles.js
particlesJS('particles-js', {
    particles: {
        number: { value: 80, density: { enable: true, value_area: 800 } },
        color: { value: "#dc2626" },
        shape: { type: "circle" },
        opacity: { value: 0.5, random: true },
        size: { value: 3, random: true },
        line_linked: {
            enable: true,
            distance: 150,
            color: "#dc2626",
            opacity: 0.4,
            width: 1
        },
        move: {
            enable: true,
            speed: 2,
            direction: "none",
            random: true,
            straight: false,
            out_mode: "out",
            bounce: false
        }
    },
    interactivity: {
        detect_on: "canvas",
        events: {
            onhover: { enable: true, mode: "repulse" },
            onclick: { enable: true, mode: "push" },
            resize: true
        }
    }
});

// Loading Screen
window.addEventListener('load', () => {
    const loadingScreen = document.querySelector('.loading-screen');
    setTimeout(() => {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 500);
    }, 1500);
});

// Contadores animados
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    
    counters.forEach(counter => {
        const target = +counter.getAttribute('data-count');
        const increment = target / 100;
        let current = 0;
        
        const updateCounter = () => {
            if (current < target) {
                current += increment;
                counter.textContent = Math.ceil(current);
                setTimeout(updateCounter, 20);
            } else {
                counter.textContent = target;
            }
        };
        
        updateCounter();
    });
}

// Intersection Observer para contadores
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

observer.observe(document.querySelector('.stats'));

// Gestión de productos y filtros
const filterButtons = document.querySelectorAll('.filter-btn');
const categoryButtons = document.querySelectorAll('.category-cta[data-filter]');
const footerFilterLinks = document.querySelectorAll('.footer-filter[data-filter]');
const productCards = Array.from(document.querySelectorAll('.product-card'));

const applyCategoryFilter = (filter = 'all') => {
    const normalized = filter || 'all';

    filterButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.filter === normalized);
    });

    productCards.forEach((card) => {
        const matches = normalized === 'all' || card.dataset.category === normalized;
        card.style.display = matches ? 'block' : 'none';
    });
};

filterButtons.forEach((button) => {
    button.addEventListener('click', () => applyCategoryFilter(button.dataset.filter));
});

const auxiliaryFilterTriggers = [...categoryButtons, ...footerFilterLinks];

auxiliaryFilterTriggers.forEach((element) => {
    element.addEventListener('click', (event) => {
        if (element.tagName === 'A') {
            event.preventDefault();
        }
        applyCategoryFilter(element.dataset.filter);
        const productsSection = document.getElementById('productos');
        if (productsSection) {
            productsSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

applyCategoryFilter('all');

// Navegación y comportamiento general
const menuButton = document.querySelector('.btn-menu');
const navMenu = document.querySelector('.nav-menu');
const header = document.querySelector('.header');
const navLinks = document.querySelectorAll('.nav-link');

const toggleNavigation = (force) => {
    if (!menuButton || !navMenu) {
        return;
    }
    const shouldOpen = typeof force === 'boolean' ? force : !navMenu.classList.contains('is-open');
    navMenu.classList.toggle('is-open', shouldOpen);
    document.body.classList.toggle('nav-open', shouldOpen);
    menuButton.classList.toggle('is-active', shouldOpen);
    menuButton.setAttribute('aria-expanded', shouldOpen.toString());
};

if (menuButton) {
    menuButton.addEventListener('click', () => toggleNavigation());
}

const handleSmoothScroll = (targetId) => {
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth' });
    }
};

navLinks.forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId.startsWith('#')) {
            return;
        }
        event.preventDefault();
        handleSmoothScroll(targetId);
        toggleNavigation(false);
    });
});

const sections = document.querySelectorAll('section[id]');

const observerNav = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
                link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
        }
    });
}, { threshold: 0.55 });

document.querySelectorAll('a[href^="#"]').forEach((link) => {
    if (link.classList.contains('nav-link')) {
        return;
    }
    link.addEventListener('click', (event) => {
        const targetId = link.getAttribute('href');
        if (!targetId || !targetId.startsWith('#')) {
            return;
        }
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            event.preventDefault();
            targetElement.scrollIntoView({ behavior: 'smooth' });
        }
    });
});
sections.forEach((section) => observerNav.observe(section));

const scrollProgressBar = document.getElementById('scroll-progress');
const scrollTopButton = document.getElementById('scroll-top');

const updateScrollUI = () => {
    if (header) {
        header.classList.toggle('header-scrolled', window.scrollY > 30);
    }

    if (scrollProgressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
        scrollProgressBar.style.setProperty('--scroll-progress', `${progress}%`);
    }

    if (scrollTopButton) {
        scrollTopButton.classList.toggle('visible', window.scrollY > 320);
    }
};

window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

if (scrollTopButton) {
    scrollTopButton.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

// Utilidades para overlay general

// Utilidades para overlay general
const pageOverlay = document.getElementById('page-overlay');
const bodyElement = document.body;
let overlayContext = null;

const openOverlay = (context) => {
    if (!pageOverlay) {
        return;
    }
    overlayContext = context;
    pageOverlay.classList.add('active');
    bodyElement.classList.add('no-scroll');
};

const closeOverlay = (context) => {
    if (!pageOverlay) {
        return;
    }
    if (context && overlayContext && overlayContext !== context) {
        return;
    }
    overlayContext = null;
    pageOverlay.classList.remove('active');
    bodyElement.classList.remove('no-scroll');
};

// Gestion del carrito
const cartDrawer = document.getElementById('cart-drawer');
const cartTrigger = document.querySelector('.btn-cart');
const cartButtons = document.querySelectorAll('.btn-add-cart');
const cartItemsContainer = cartDrawer ? cartDrawer.querySelector('.cart-items') : null;
const cartEmptyState = cartDrawer ? cartDrawer.querySelector('.cart-empty') : null;
const cartTotalAmount = cartDrawer ? cartDrawer.querySelector('.cart-total-amount') : null;
const cartCloseButton = cartDrawer ? cartDrawer.querySelector('.cart-close') : null;
const checkoutButton = cartDrawer ? cartDrawer.querySelector('.btn-checkout') : null;
const cartCountBadge = document.querySelector('.cart-count');
const cartState = [];

const currencyFormatter = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0
});

const formatPrice = (value) => currencyFormatter.format(Number.isFinite(value) ? value : 0);

const updateCartIndicators = () => {
    if (!cartCountBadge) {
        return;
    }
    const itemCount = cartState.reduce((total, item) => total + item.quantity, 0);
    cartCountBadge.textContent = itemCount;
    cartCountBadge.style.display = itemCount > 0 ? 'inline-flex' : 'none';
};

const renderCartItems = () => {
    if (!cartItemsContainer || !cartEmptyState || !cartTotalAmount) {
        return;
    }

    cartItemsContainer.innerHTML = '';

    if (cartState.length === 0) {
        cartEmptyState.style.display = 'flex';
        cartTotalAmount.textContent = formatPrice(0);
        return;
    }

    cartEmptyState.style.display = 'none';

    const fragment = document.createDocumentFragment();
    let total = 0;

    cartState.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'cart-item';
        li.dataset.id = item.id;

        li.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-info">
                <div class="cart-item-top">
                    <span class="cart-item-title">${item.name}</span>
                    <button class="cart-item-remove" type="button" aria-label="Quitar ${item.name}"><i class="fas fa-times"></i></button>
                </div>
                <div class="cart-item-meta">
                    <span class="cart-item-price">${formatPrice(item.price * item.quantity)}</span>
                    <div class="cart-item-qty">
                        <button class="qty-btn" type="button" data-action="decrease" aria-label="Reducir">-</button>
                        <span class="qty-value">${item.quantity}</span>
                        <button class="qty-btn" type="button" data-action="increase" aria-label="Incrementar">+</button>
                    </div>
                </div>
            </div>
        `;

        total += item.price * item.quantity;
        fragment.appendChild(li);
    });

    cartItemsContainer.appendChild(fragment);
    cartTotalAmount.textContent = formatPrice(total);
};

const updateCartUI = () => {
    updateCartIndicators();
    renderCartItems();
};

const toggleCart = (shouldOpen = true) => {
    if (!cartDrawer) {
        return;
    }

    if (cartTrigger) {
        cartTrigger.setAttribute('aria-expanded', shouldOpen.toString());
    }

    if (shouldOpen) {
        cartDrawer.classList.add('active');
        openOverlay('cart');
    } else {
        cartDrawer.classList.remove('active');
        if (overlayContext === 'cart') {
            closeOverlay('cart');
        }
    }
};

const addItemToCart = (data) => {
    const existing = cartState.find((item) => item.id === data.id);

    if (existing) {
        existing.quantity += 1;
    } else {
        cartState.push({
            id: data.id,
            name: data.name,
            price: data.price,
            image: data.image,
            quantity: 1
        });
    }

    updateCartUI();
};

const removeItemFromCart = (id) => {
    const index = cartState.findIndex((item) => item.id === id);
    if (index !== -1) {
        cartState.splice(index, 1);
        updateCartUI();
    }
};

const changeCartQuantity = (id, delta) => {
    const item = cartState.find((entry) => entry.id === id);
    if (!item) {
        return;
    }

    item.quantity += delta;
    if (item.quantity <= 0) {
        removeItemFromCart(id);
        return;
    }

    updateCartUI();
};

cartButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const card = button.closest('.product-card');
        if (!card) {
            return;
        }

        const productData = {
            id: card.dataset.productId || card.dataset.productName || Math.random().toString(36).slice(2, 8),
            name: card.dataset.productName || (card.querySelector('.product-title') ? card.querySelector('.product-title').textContent.trim() : 'Producto'),
            price: Number(card.dataset.productPrice) || 0,
            image: card.dataset.productImage || (card.querySelector('img') ? card.querySelector('img').src : '')
        };

        addItemToCart(productData);
        toggleCart(true);

        if (!button.dataset.label) {
            button.dataset.label = button.innerHTML;
        }
        button.disabled = true;
        button.innerHTML = '<i class="fas fa-check"></i> Agregado';

        setTimeout(() => {
            button.disabled = false;
            button.innerHTML = button.dataset.label;
        }, 1400);
    });
});

if (cartTrigger) {
    cartTrigger.setAttribute('aria-expanded', 'false');
    cartTrigger.addEventListener('click', () => {
        const isOpen = cartDrawer ? cartDrawer.classList.contains('active') : false;
        toggleCart(!isOpen);
    });
}

if (cartCloseButton) {
    cartCloseButton.addEventListener('click', () => toggleCart(false));
}

if (checkoutButton) {
    checkoutButton.addEventListener('click', () => {
        if (cartState.length === 0) {
            alert('Tu carrito está vacío por ahora.');
            return;
        }

        const total = cartTotalAmount ? cartTotalAmount.textContent : '';
        alert('Gracias por tu compra simulada. Total estimado: ' + total);
        cartState.splice(0, cartState.length);
        updateCartUI();
        toggleCart(false);
    });
}

if (cartItemsContainer) {
    cartItemsContainer.addEventListener('click', (event) => {
        const target = event.target;
        const cartItem = target.closest('.cart-item');
        if (!cartItem) {
            return;
        }

        const id = cartItem.dataset.id;

        if (target.closest('.cart-item-remove')) {
            removeItemFromCart(id);
            return;
        }

        const qtyButton = target.closest('.qty-btn');
        if (qtyButton) {
            const action = qtyButton.dataset.action;
            changeCartQuantity(id, action === 'increase' ? 1 : -1);
        }
    });
}

updateCartUI();

// Buscador y asistente de contenido
const searchPanel = document.getElementById('search-panel');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');
const searchEmptyState = searchResults ? searchResults.querySelector('.search-empty') : null;
const searchCloseButton = document.querySelector('.search-close');
const searchTrigger = document.querySelector('.btn-search');

const categoryCards = Array.from(document.querySelectorAll('.category-card'));
const searchDataset = [
    ...productCards.map((card) => ({
        type: 'Producto',
        id: card.id,
        name: card.dataset.productName || card.querySelector('.product-title')?.textContent?.trim() || 'Producto táctico',
        description: card.querySelector('.product-description')?.textContent?.trim() || '',
        price: Number(card.dataset.productPrice) || 0,
        category: card.dataset.category,
        anchor: `#${card.id}`,
        filter: card.dataset.category
    })),
    ...categoryCards.map((card) => ({
        type: 'Categoría',
        name: card.querySelector('h3')?.textContent?.trim() || 'Categoría',
        description: card.querySelector('p')?.textContent?.trim() || '',
        price: null,
        category: card.querySelector('.category-cta')?.dataset.filter || null,
        anchor: '#productos',
        filter: card.querySelector('.category-cta')?.dataset.filter || null
    })),
    {
        type: 'Sección',
        name: 'Nosotros',
        description: 'Historia, certificaciones y equipo Tactical Elite.',
        price: null,
        category: null,
        anchor: '#nosotros',
        filter: null
    },
    {
        type: 'Sección',
        name: 'Contacto',
        description: 'Agenda demostraciones y solicita cotizaciones a medida.',
        price: null,
        category: null,
        anchor: '#contacto',
        filter: null
    }
];

const normalizeText = (value = '') => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const renderSearchResults = (query = '') => {
    if (!searchResults) {
        return;
    }

    const list = searchResults.querySelector('.search-list');
    if (list) {
        list.remove();
    }

    const trimmed = query.trim();

    if (!trimmed) {
        if (searchEmptyState) {
            searchEmptyState.style.display = 'flex';
            const message = searchEmptyState.querySelector('p');
            if (message) {
                message.textContent = 'Empieza a escribir para localizar productos, categorías o servicios.';
            }
        }
        return;
    }

    const normalizedQuery = normalizeText(trimmed);
    const matches = searchDataset.filter((item) => {
        const haystack = `${item.name} ${item.description} ${item.type} ${item.category || ''}`;
        return normalizeText(haystack).includes(normalizedQuery);
    }).slice(0, 8);

    if (searchEmptyState) {
        if (matches.length === 0) {
            searchEmptyState.style.display = 'flex';
            const message = searchEmptyState.querySelector('p');
            if (message) {
                message.textContent = `No encontramos resultados para "${trimmed}".`;
            }
        } else {
            searchEmptyState.style.display = 'none';
        }
    }

    if (!matches.length) {
        return;
    }

    const resultList = document.createElement('ul');
    resultList.className = 'search-list';

    matches.forEach((item) => {
        const listItem = document.createElement('li');
        listItem.className = 'search-item';

        listItem.innerHTML = `
            <button class="search-item-action" type="button" data-anchor="${item.anchor}" data-filter="${item.filter || ''}" data-type="${item.type}">
                <span class="search-item-type">${item.type}</span>
                <span class="search-item-title">${item.name}</span>
                <span class="search-item-description">${item.description}</span>
                ${item.price ? `<span class="search-item-price">${formatPrice(item.price)}</span>` : ''}
            </button>
        `;

        resultList.appendChild(listItem);
    });

    searchResults.appendChild(resultList);
};

const toggleSearch = (shouldOpen = true) => {
    if (!searchPanel) {
        return;
    }

    const open = Boolean(shouldOpen);
    searchPanel.classList.toggle('active', open);
    if (searchTrigger) {
        searchTrigger.setAttribute('aria-expanded', open.toString());
    }

    if (open) {
        toggleNavigation(false);
        openOverlay('search');
        renderSearchResults('');
        if (searchForm) {
            searchForm.reset();
        }
        if (searchInput) {
            setTimeout(() => searchInput.focus(), 120);
        }
    } else {
        if (overlayContext === 'search') {
            closeOverlay('search');
        }
        if (searchForm) {
            searchForm.reset();
        }
        renderSearchResults('');
    }
};

if (searchTrigger) {
    searchTrigger.setAttribute('aria-expanded', 'false');
    searchTrigger.setAttribute('aria-haspopup', 'dialog');
    searchTrigger.setAttribute('aria-controls', 'search-panel');
    searchTrigger.addEventListener('click', () => toggleSearch(true));
}

if (searchCloseButton) {
    searchCloseButton.addEventListener('click', () => toggleSearch(false));
}

if (searchForm && searchInput) {
    searchForm.addEventListener('submit', (event) => event.preventDefault());
    searchInput.addEventListener('input', (event) => renderSearchResults(event.target.value));
}

if (searchResults) {
    searchResults.addEventListener('click', (event) => {
        const action = event.target.closest('.search-item-action');
        if (!action) {
            return;
        }
        const anchor = action.dataset.anchor;
        const filter = action.dataset.filter;
        const type = action.dataset.type;

        toggleSearch(false);

        if (filter) {
            applyCategoryFilter(filter);
        }

        if (anchor) {
            handleSmoothScroll(anchor);
            if (type === 'Producto') {
                const highlightTarget = document.querySelector(anchor);
                if (highlightTarget) {
                    highlightTarget.classList.add('search-highlight');
                    setTimeout(() => highlightTarget.classList.remove('search-highlight'), 1600);
                }
            }
        }
    });
}

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && searchPanel && searchPanel.classList.contains('active')) {
        toggleSearch(false);
    }
});

// Modal de autenticacion
const authModal = document.getElementById('auth-modal');
const authTrigger = document.querySelector('.btn-auth');
const authCloseButton = authModal ? authModal.querySelector('.auth-close') : null;
const authTabs = authModal ? authModal.querySelectorAll('.auth-tab') : [];
const authForms = authModal ? authModal.querySelectorAll('.auth-form') : [];
const authAlert = authModal ? authModal.querySelector('.auth-alert') : null;
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

const setActiveAuthTab = (targetId) => {
    authTabs.forEach((tab) => {
        const isActive = tab.dataset.target === targetId;
        tab.classList.toggle('active', isActive);
    });

    authForms.forEach((form) => {
        form.classList.toggle('active', form.id === targetId);
    });
};

const toggleAuth = (shouldOpen = true) => {
    if (!authModal) {
        return;
    }

    if (shouldOpen) {
        authModal.classList.add('active');
        if (authTrigger) {
            authTrigger.setAttribute('aria-expanded', 'true');
        }
        setActiveAuthTab('login-form');
        openOverlay('auth');
    } else {
        authModal.classList.remove('active');
        if (authTrigger) {
            authTrigger.setAttribute('aria-expanded', 'false');
        }
        if (overlayContext === 'auth') {
            closeOverlay('auth');
        }
        if (authAlert) {
            authAlert.classList.remove('active', 'success', 'error');
            authAlert.textContent = '';
        }
    }
};

const showAuthAlert = (type, message) => {
    if (!authAlert) {
        return;
    }
    authAlert.textContent = message;
    authAlert.classList.remove('success', 'error');
    authAlert.classList.add('active');
    if (type) {
        authAlert.classList.add(type);
    }
};

if (authTrigger) {
    authTrigger.setAttribute('aria-haspopup', 'dialog');
    authTrigger.setAttribute('aria-expanded', 'false');
    authTrigger.setAttribute('aria-controls', 'auth-modal');
    authTrigger.addEventListener('click', () => toggleAuth(true));
}

if (authCloseButton) {
    authCloseButton.addEventListener('click', () => toggleAuth(false));
}

authTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
        if (tab.classList.contains('active')) {
            return;
        }
        setActiveAuthTab(tab.dataset.target);
        if (authAlert) {
            authAlert.classList.remove('active', 'success', 'error');
            authAlert.textContent = '';
        }
    });
});

if (loginForm) {
    loginForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const formData = new FormData(loginForm);
        const email = (formData.get('login-email') || '').toString().trim();

        showAuthAlert('success', email ? `Bienvenido de nuevo, ${email}. Acceso seguro habilitado.` : 'Inicio de sesión completado.');

        setTimeout(() => {
            toggleAuth(false);
            loginForm.reset();
        }, 1800);
    });
}

if (registerForm) {
    registerForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const formData = new FormData(registerForm);
        const name = (formData.get('register-name') || 'Usuario').toString().trim().split(' ')[0];

        showAuthAlert('success', `Registro completado, ${name}. Revisa tu correo para confirmar.`);
        setActiveAuthTab('login-form');

        setTimeout(() => {
            toggleAuth(false);
            registerForm.reset();
        }, 2200);
    });
}

// Formulario de contacto
const contactForm = document.getElementById('contact-form');
const contactAlert = contactForm ? contactForm.querySelector('.contact-alert') : null;

const showContactAlert = (type, message) => {
    if (!contactAlert) {
        return;
    }
    contactAlert.textContent = message;
    contactAlert.classList.remove('success', 'error');
    contactAlert.classList.add('active');
    if (type) {
        contactAlert.classList.add(type);
    }
};

if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const formData = new FormData(contactForm);
        const name = (formData.get('contact-name') || 'Operador').toString().trim().split(' ')[0];
        const topic = (formData.get('contact-topic') || 'solución táctica').toString().trim();

        showContactAlert('success', 'Briefing solicitado con éxito, ' + name + '. Nuestro equipo te contactará para ' + topic + '.');

        setTimeout(() => {
            contactForm.reset();
            if (contactAlert) {
                contactAlert.classList.remove('active', 'success', 'error');
                contactAlert.textContent = '';
            }
        }, 3200);
    });
}

// Chat de soporte
const supportChat = document.getElementById('support-chat');
const chatToggle = document.getElementById('chat-toggle');
const chatCloseButton = supportChat ? supportChat.querySelector('.chat-close') : null;
const chatMessages = supportChat ? supportChat.querySelector('.chat-messages') : null;
const chatForm = document.getElementById('chat-form');
const chatInput = chatForm ? chatForm.querySelector('#chat-input') : null;
const chatQuickReplies = supportChat ? supportChat.querySelectorAll('.chat-quick') : [];

const toggleChat = (force) => {
    if (!supportChat) {
        return;
    }
    const shouldOpen = typeof force === 'boolean' ? force : !supportChat.classList.contains('open');
    supportChat.classList.toggle('open', shouldOpen);
    if (shouldOpen && chatInput) {
        setTimeout(() => chatInput.focus(), 200);
    }
};

const appendChatMessage = (role, text) => {
    if (!chatMessages) {
        return;
    }
    const bubble = document.createElement('div');
    bubble.className = 'chat-message ' + role;
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    bubble.appendChild(paragraph);
    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
};

const buildBotReply = (message) => {
    const normalized = message.toLowerCase();
    const simplified = normalized.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    if (simplified.includes('envio')) {
        return 'Los envíos express tardan 24-48 horas según la ciudad. En pedidos especiales coordinamos entregas prioritarias.';
    }
    if (simplified.includes('garantia')) {
        return 'Todo el equipo cuenta con garantía de fábrica y soporte especializado. Gestionamos reemplazos en menos de 5 días hábiles.';
    }
    if (simplified.includes('precio') || simplified.includes('descuento')) {
        return 'Nuestros precios son referenciales para entrenamiento. Podemos generar cotizaciones personalizadas bajo solicitud.';
    }
    if (simplified.includes('disponibilidad') || simplified.includes('stock')) {
        return 'Verificamos inventario en tiempo real. Indica el modelo y te confirmo disponibilidad al instante.';
    }
    if (simplified.includes('hola') || simplified.includes('buenas')) {
        return 'Hola, gracias por contactarnos. Dime qué información necesitas y con gusto te apoyaré.';
    }

    return 'He registrado tu consulta. Un agente humano reforzará la respuesta en breve. Mientras tanto puedo ayudarte con envíos, garantías o especificaciones.';
};

const handleChatMessage = (text) => {
    if (!text) {
        return;
    }
    appendChatMessage('user', text);
    setTimeout(() => {
        appendChatMessage('bot', buildBotReply(text));
    }, 650);
};

if (chatToggle) {
    chatToggle.addEventListener('click', () => toggleChat());
}

if (chatCloseButton) {
    chatCloseButton.addEventListener('click', () => toggleChat(false));
}

if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const value = chatInput.value.trim();
        chatInput.value = '';
        handleChatMessage(value);
    });
}

chatQuickReplies.forEach((button) => {
    button.addEventListener('click', () => {
        const text = button.textContent.trim();
        toggleChat(true);
        handleChatMessage(text);
    });
});

if (pageOverlay) {
    pageOverlay.addEventListener('click', () => {
        if (cartDrawer && cartDrawer.classList.contains('active')) {
            toggleCart(false);
        }
        if (authModal && authModal.classList.contains('active')) {
            toggleAuth(false);
        }
        if (searchPanel && searchPanel.classList.contains('active')) {
            toggleSearch(false);
        }
    });
}

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && searchPanel && searchPanel.classList.contains('active')) {
        toggleSearch(false);
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const activeElement = document.activeElement;
        const isTypingField = activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA' || activeElement.isContentEditable);
        if (!isTypingField) {
            event.preventDefault();
            toggleSearch(true);
        }
    }
});