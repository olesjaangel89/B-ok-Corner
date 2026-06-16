document.addEventListener('DOMContentLoaded', () => {
    // ========== БУРГЕР-МЕНЮ ==========
    const burgerBtn = document.getElementById('burgerBtn');
    const navMenu = document.getElementById('navMenu');

    burgerBtn?.addEventListener('click', () => {
        burgerBtn.classList.toggle('active');
        navMenu.classList.toggle('active');
        document.body.classList.toggle('menu-open');
    });

    navMenu?.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            burgerBtn.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.classList.remove('menu-open');
        });
    });

    // ========== СЛАЙДЕР ==========
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    let currentSlide = 0;

    function showSlide(index) {
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));
        currentSlide = (index + slides.length) % slides.length;
        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
    }

    document.querySelector('.slider-btn.prev')?.addEventListener('click', () => showSlide(currentSlide - 1));
    document.querySelector('.slider-btn.next')?.addEventListener('click', () => showSlide(currentSlide + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => showSlide(i)));

    // ========== ВКЛАДКИ ==========
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.dataset.tab).classList.add('active');
        });
    });

    // ========== КОРЗИНА ==========
    let cart = JSON.parse(localStorage.getItem('bookCornerCart')) || [];
    const cartModal = document.getElementById('cartModal');
    const cartTrigger = document.getElementById('cartTrigger');
    const cartTriggerMobile = document.getElementById('cartTriggerMobile');
    const cartCloseBtn = document.getElementById('closeCartBtn');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartItemsEl = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');
    const cartCountEls = document.querySelectorAll('.cart-count');

    function saveCart() {
        localStorage.setItem('bookCornerCart', JSON.stringify(cart));
        updateCartUI();
    }

    function updateCartUI() {
        const count = cart.reduce((acc, item) => acc + item.qty, 0);
        cartCountEls.forEach(el => el.textContent = count);
    }

    function renderCart() {
        if (cart.length === 0) {
            cartItemsEl.innerHTML = '<p class="cart-empty">Корзина пуста</p>';
            cartTotalEl.textContent = '0';
            return;
        }

        let html = '';
        let total = 0;

        cart.forEach((item, index) => {
            const itemTotal = item.price * item.qty;
            total += itemTotal;
            html += `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h4>${item.title}</h4>
                        <p>${item.price} ₽ × ${item.qty} = ${itemTotal} ₽</p>
                    </div>
                    <div class="cart-controls">
                        <button onclick="window.changeQty(${index}, -1)">−</button>
                        <span>${item.qty}</span>
                        <button onclick="window.changeQty(${index}, 1)">+</button>
                        <button onclick="window.removeFromCart(${index})" style="margin-left:5px; color:#C44536;">×</button>
                    </div>
                </div>`;
        });

        cartItemsEl.innerHTML = html;
        cartTotalEl.textContent = total.toLocaleString('ru-RU');
    }

    function openCart() {
        cartModal?.classList.add('open');
        renderCart();
    }

    function closeCart() {
        cartModal?.classList.remove('open');
    }

    cartTrigger?.addEventListener('click', openCart);
    cartTriggerMobile?.addEventListener('click', (e) => { e.preventDefault(); openCart(); });
    cartCloseBtn?.addEventListener('click', closeCart);
    cartOverlay?.addEventListener('click', closeCart);

    window.changeQty = (index, change) => {
        if (cart[index]) {
            cart[index].qty += change;
            if (cart[index].qty <= 0) cart.splice(index, 1);
        }
        saveCart();
        renderCart();
    };

    window.removeFromCart = (index) => {
        cart.splice(index, 1);
        saveCart();
        renderCart();
    };

    // Добавление в корзину (разные версии)
    document.querySelectorAll('.btn-add, .btn-printed, .btn-electronic').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.dataset.id;
            const title = this.dataset.title;
            const price = parseFloat(this.dataset.price);
            const version = this.dataset.version;
            
            const versionLabel = version === 'electronic' ? '(Электронная версия)' : '(Печатная версия)';
            const cartId = `${id}-${version}`;
            
            const existing = cart.find(i => i.cartId === cartId);
            
            if (existing) {
                existing.qty++;
            } else {
                cart.push({
                    cartId,
                    id,
                    title: `${title} ${versionLabel}`,
                    price,
                    version,
                    qty: 1
                });
            }
            
            saveCart();
            openCart();
            
            // Визуальный фидбек на кнопке
            const originalText = this.textContent;
            this.textContent = '✓ Добавлено';
            this.style.pointerEvents = 'none';
            setTimeout(() => {
                this.textContent = originalText;
                this.style.pointerEvents = 'auto';
            }, 1200);
        });
    });

    // Оформление заказа
    document.getElementById('checkoutBtn')?.addEventListener('click', () => {
        if (cart.length === 0) return alert('Корзина пуста!');
        const total = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
        if (confirm(`Оформить заказ на сумму ${total.toLocaleString('ru-RU')} ₽?`)) {
            alert('Спасибо за заказ! Мы свяжемся с вами.');
            cart = [];
            saveCart();
            renderCart();
            closeCart();
        }
    });

    // Инициализация при загрузке
    updateCartUI();
});