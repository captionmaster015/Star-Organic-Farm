// Custom Logic for Star Organic Farm
$(document).ready(function () {
    console.log("Star Organic Farm - Premium Experience Loaded");

    // Navbar Scroll Effect (Glassmorphism on scroll)
    $(window).scroll(function () {
        if ($(this).scrollTop() > 50) {
            $('.navbar').addClass('shadow-sm').css('padding', '0.5rem 0');
        } else {
            $('.navbar').removeClass('shadow-sm').css('padding', '1rem 0');
        }
    });

    // Smooth scroll for anchor links
    $('a[href^="#"]').on('click', function (event) {
        var target = $(this.getAttribute('href'));
        if (target.length) {
            event.preventDefault();
            $('html, body').stop().animate({
                scrollTop: target.offset().top - 80
            }, 1000);
        }
    });

    // Scroll Reveal Animation
    function reveal() {
        var reveals = document.querySelectorAll(".reveal");
        for (var i = 0; i < reveals.length; i++) {
            var windowHeight = window.innerHeight;
            var elementTop = reveals[i].getBoundingClientRect().top;
            var elementVisible = 150;
            if (elementTop < windowHeight - elementVisible) {
                reveals[i].classList.add("active");
            }
        }
    }
    window.addEventListener("scroll", reveal);

    // Trigger once on load
    reveal();

    // --- Floating Widgets Logic ---
    const scrollTopBtn = $('#scrollTopBtn');

    $(window).scroll(function () {
        if ($(this).scrollTop() > 300) {
            scrollTopBtn.addClass('show');
        } else {
            scrollTopBtn.removeClass('show');
        }
    });

    scrollTopBtn.click(function () {
        $('html, body').animate({ scrollTop: 0 }, 800);
        return false;
    });

    // Chat Bot Logic
    const chatBtn = $('#chatBtn');
    const chatWindow = $('#chatWindow');
    const closeChat = $('#closeChat');

    chatBtn.click(function () {
        chatWindow.fadeToggle();
    });

    closeChat.click(function () {
        chatWindow.fadeOut();
    });

    // Simple Chat Simulation
    $('#sendMessage').click(function () {
        const input = $('#chatInput');
        const msg = input.val();
        if (msg.trim() !== '') {
            // User Message
            $('#chatBody').append(`<div class="bg-success text-white p-2 rounded align-self-end mb-2 ms-auto" style="max-width: 80%; border-radius: 10px 10px 0 10px;">${msg}</div>`);
            input.val('');

            // Auto Scroll
            $('#chatBody').scrollTop($('#chatBody')[0].scrollHeight);

            // Bot Response (Simulated Delay)
            setTimeout(function () {
                $('#chatBody').append(`<div class="bg-light p-2 rounded align-self-start mb-2" style="max-width: 80%; border-radius: 10px 10px 10px 0;">Thanks for your message! Our team will reach out shortly. In the meantime, feel free to browse our Products page.</div>`);
                $('#chatBody').scrollTop($('#chatBody')[0].scrollHeight);
            }, 1000);
        }
    });

    // --- Product Data Engine ---



    // --- E-commerce Logic ---
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    // Initial UI Update
    updateCartIcon();

    // Add to Cart Logic
    $(document).on('click', '.add-to-cart-btn', function (e) {
        // If it's a link styled as button, prevent nav
        if ($(this).is('a')) e.preventDefault();

        // Construct product object from data attributes
        const productInfo = {
            id: $(this).data('id'),
            title: $(this).data('title'),
            price: parseFloat($(this).data('price')),
            image: $(this).data('image')
        };

        // Basic validation
        if (productInfo.id && productInfo.title) {
            // Check for quantity input
            // 1. Look for input inside the same container (card body)
            let qty = 1;
            const $qtyInput = $(this).closest('.product-item, .product-details, .card-body, .container').find('#qtyInput, .cart-qty-input-product');

            // If found and valid
            if ($qtyInput.length > 0) {
                const val = parseInt($qtyInput.val());
                if (!isNaN(val) && val > 0) qty = val;
            }

            addToCart(productInfo, qty);
        } else {
            console.error("Missing product data", productInfo);
        }
    });

    function addToCart(product, quantity = 1) {
        const existingItem = cart.find(item => item.id === product.id);

        if (existingItem) {
            existingItem.qty += quantity;
        } else {
            cart.push({ ...product, qty: quantity });
        }

        saveCart();
        updateCartIcon();

        // Add animation to badge
        $('.cart-badge').addClass('animate__animated animate__heartBeat');
        setTimeout(() => {
            $('.cart-badge').removeClass('animate__animated animate__heartBeat');
        }, 1000);

        showToast(`Added <strong>${product.title}</strong> to cart!`);
    }

    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
        if (window.location.pathname.includes('cart.html')) {
            renderCartPage();
        }
    }

    function updateCartIcon() {
        const count = cart.reduce((sum, item) => sum + item.qty, 0);
        $('#cartCount').text(count);
    }

    // --- Cart Page Rendering ---
    if (window.location.pathname.includes('cart.html')) {
        renderCartPage();

        // Quantity Change
        $(document).on('input', '.cart-qty-input', function () {
            const id = $(this).data('id');
            const newQty = parseInt($(this).val());
            if (newQty > 0) {
                const item = cart.find(i => i.id === id);
                if (item) item.qty = newQty;
                saveCart();
            }
        });

        // Remove Item
        $(document).on('click', '.remove-item-btn', function () {
            const id = $(this).data('id');
            cart = cart.filter(item => item.id !== id);
            saveCart();
            updateCartIcon();
            showToast("Item removed from cart.");
        });
    }

    function renderCartPage() {
        const $tbody = $('#cartTableBody');
        $tbody.empty();

        let subtotal = 0;

        if (cart.length === 0) {
            $tbody.html('<tr><td colspan="5" class="text-center py-4">Your cart is empty. <a href="products.html">Start Shopping</a></td></tr>');
        } else {
            cart.forEach(item => {
                const total = item.price * item.qty;
                subtotal += total;

                const row = `
                    <tr>
                        <td class="ps-4">
                            <div class="d-flex align-items-center">
                                <img src="${item.image}" alt="${item.title}" class="rounded me-3" style="width: 50px; height: 50px; object-fit: cover;">
                                <span>${item.title}</span>
                            </div>
                        </td>
                        <td>$${item.price.toFixed(2)}</td>
                        <td>
                            <input type="number" class="form-control form-control-sm text-center cart-qty-input" value="${item.qty}" min="1" style="width: 60px;" data-id="${item.id}">
                        </td>
                        <td class="fw-bold">$${total.toFixed(2)}</td>
                        <td class="text-end pe-4">
                            <button class="btn btn-sm btn-outline-danger remove-item-btn" data-id="${item.id}"><i class="fas fa-trash"></i></button>
                        </td>
                    </tr>
                `;
                $tbody.append(row);
            });
        }

        $('#cartSubtotal').text('$' + subtotal.toFixed(2));
        $('#cartTotal').text('$' + subtotal.toFixed(2));
    }

    // --- Checkout Page Logic ---
    if (window.location.pathname.includes('checkout.html')) {
        renderCheckoutSummary();

        // Handle Form Submit
        $('#placeOrderForm').on('submit', function (e) {
            if (!this.checkValidity()) {
                e.preventDefault();
                e.stopPropagation();
                showToast("Please correct the errors in the form.");
            } else {
                e.preventDefault();
                placeOrder();
            }
            $(this).addClass('was-validated');
        });
    }

    function renderCheckoutSummary() {
        if (cart.length === 0) {
            window.location.href = 'cart.html';
            return;
        }

        const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        $('#checkoutSubtotal').text('$' + subtotal.toFixed(2));
        $('#checkoutTotal').text('$' + subtotal.toFixed(2));

        // Render mini items list (optional)
        const $list = $('#checkoutItemsList');
        $list.empty();
        cart.forEach(item => {
            $list.append(`
                <li class="list-group-item d-flex justify-content-between lh-sm">
                    <div>
                        <h6 class="my-0">${item.title}</h6>
                        <small class="text-muted">Qty: ${item.qty}</small>
                    </div>
                    <span class="text-muted">$${(item.price * item.qty).toFixed(2)}</span>
                </li>
            `);
        });
    }

    function placeOrder() {
        // Basic validation
        const name = $('#custName').val().trim();
        const email = $('#custEmail').val().trim();
        const phone = $('#custPhone').val().trim();
        const address = $('#custAddress').val().trim();
        const city = $('#custCity').val().trim();
        const pincode = $('#custPincode').val().trim();
        const deliveryDate = $('#deliveryDate').val();
        const notes = $('#orderNotes').val().trim();

        const subtotal = cart.reduce((sum, it) => sum + it.price * it.qty, 0);
        const orderId = 'ORD' + Date.now();
        const order = {
            id: orderId,
            items: cart,
            subtotal: subtotal,
            delivery: { name, email, phone, address, city, pincode, deliveryDate, notes },
            placedAt: new Date().toISOString(),
            status: 'Pending'
        };

        const orders = JSON.parse(localStorage.getItem('sof_orders')) || [];
        orders.push(order);
        localStorage.setItem('sof_orders', JSON.stringify(orders));

        // Clear cart
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartIcon();

        // Redirect to success
        window.location.href = `order-confirmation.html?id=${orderId}`;
    }

    // --- Order Confirmation Logic ---
    if (window.location.pathname.includes('order-confirmation.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const orderId = urlParams.get('id');
        if (orderId) {
            $('#orderIdDisplay').text(orderId);
        }
    }


    // --- Toast Logic ---
    function showToast(message) {
        const toast = $(`<div class="custom-toast"><i class="fas fa-check-circle text-success"></i> ${message}</div>`);
        $('#toastContainer').append(toast);

        toast[0].offsetHeight; // Trigger reflow
        toast.addClass('show');

        setTimeout(() => {
            toast.removeClass('show');
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    }

    // Search Handler (Demo)
    $('.nav-search-form').on('submit', function (e) {
        e.preventDefault();
        const term = $(this).find('input').val();
        if (term) showToast("Searching for: " + term);
    });

});
