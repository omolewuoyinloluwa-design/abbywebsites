// ======================================
// GOD'S ABBY - MAIN JAVASCRIPT
// ======================================


// SUPABASE CONNECTION

const SUPABASE_URL = "https://vthjwqswjibsodzxifkc.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_hGL6cTLOQonUN2jYiI8uVQ_fzcPQ2kP";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);


// ======================================
// PRODUCT DATABASE
// ======================================

let products = [];

let cart = JSON.parse(localStorage.getItem("abbyCart")) || [];
let wishlist = JSON.parse(localStorage.getItem("abbyWishlist")) || [];

const money = amount =>
    "₦" + Number(amount).toLocaleString("en-NG");


// LOAD PRODUCTS FROM SUPABASE

async function loadProducts() {

    const grid = document.getElementById("productGrid");

    if (!grid) return;

    grid.innerHTML = "<p>Loading products...</p>";

    const { data, error } = await supabaseClient
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error(error);
        grid.innerHTML = "<p>Could not load products.</p>";
        return;
    }

    products = data.map(product => ({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        category: (product.category || "").trim().toLowerCase(),
        image: product.image_url || "",
        description: product.description || ""
    }));

    displayProducts();
}


// DISPLAY PRODUCTS

function displayProducts(list = products) {

    const grid = document.getElementById("productGrid");

    if (!grid) return;

    grid.innerHTML = "";

    if (list.length === 0) {
        grid.innerHTML = "<p>No products found.</p>";
        return;
    }

    list.forEach(product => {

        const card = document.createElement("div");

        card.className = "product-card";
        card.style.cursor = "pointer";

card.addEventListener("click", function(event) {
    if (event.target.closest("button")) return;

    window.location.href = `product.html?id=${product.id}`;
});

        card.innerHTML = `
            <button class="wish-btn"
                onclick="addWishlist(${product.id})">♡</button>

            <img src="${escapeHTML(product.image)}"
                alt="${escapeHTML(product.name)}">

            <div class="product-info">

                <h3>${escapeHTML(product.name)}</h3>

                <p class="price">${money(product.price)}</p>

                <button class="add-btn"
                    onclick="addToCart(${product.id})">
                    ADD TO BAG +
                </button>

            </div>
        `;

        grid.appendChild(card);

    });

}


// ======================================
// SEARCH
// ======================================

function searchProducts() {

    const input = document.getElementById("searchInput");

    if (!input) return;

    const value = input.value.toLowerCase();

    const result = products.filter(product =>
        product.name.toLowerCase().includes(value)
    );

    displayProducts(result);
}

document.getElementById("searchInput")
    ?.addEventListener("input", searchProducts);


// ======================================
// PRODUCT FILTER
// ======================================

function filterProducts(category, button) {

    document.querySelectorAll(".filter-buttons button")
        .forEach(btn => btn.classList.remove("active"));

    if (button) {
        button.classList.add("active");
    }

    if (category === "all") {
        displayProducts(products);
    } else {
        displayProducts(
            products.filter(product => product.category === category)
        );
    }

}


// ======================================
// SHOPPING CART
// ======================================

function saveCart() {

    localStorage.setItem("abbyCart", JSON.stringify(cart));

}


function addToCart(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {

        existing.quantity++;

    } else {

        cart.push({
            ...product,
            quantity: 1
        });

    }

    saveCart();

    updateCart();

    alert(product.name + " added to your bag!");

}


function updateCart() {

    const container = document.getElementById("cartItems");

    if (!container) return;

    container.innerHTML = "";

    let total = 0;
    let count = 0;

    if (cart.length === 0) {

        container.innerHTML =
            '<p class="empty-message">Your shopping bag is empty.</p>';

    }

    cart.forEach(item => {

        total += item.price * item.quantity;
        count += item.quantity;

        container.innerHTML += `

            <div class="cart-item">

                <img src="${escapeHTML(item.image || "")}">

                <div>

                    <strong>${escapeHTML(item.name)}</strong>

                    <p>${money(item.price)}</p>

                    <button onclick="changeQuantity(${item.id}, -1)">−</button>

                    ${item.quantity}

                    <button onclick="changeQuantity(${item.id}, 1)">+</button>

                    <button onclick="removeItem(${item.id})">Remove</button>

                </div>

            </div>

        `;

    });

    const cartTotal = document.getElementById("cartTotal");
    const cartCount = document.getElementById("cartCount");

    if (cartTotal) cartTotal.textContent = money(total);

    if (cartCount) cartCount.textContent = count;

}


function changeQuantity(id, amount) {

    const item = cart.find(product => product.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {

        cart = cart.filter(product => product.id !== id);

    }

    saveCart();

    updateCart();

}


function removeItem(id) {

    cart = cart.filter(product => product.id !== id);

    saveCart();

    updateCart();

}


function toggleCart() {

    document.getElementById("cartPanel")?.classList.add("open");

    document.getElementById("overlay")?.classList.add("show");

}


function closeCart() {

    document.getElementById("cartPanel")?.classList.remove("open");

    document.getElementById("overlay")?.classList.remove("show");

}


// ======================================
// WISHLIST
// ======================================

function addWishlist(id) {

    if (!wishlist.includes(id)) {

        wishlist.push(id);

    } else {

        wishlist = wishlist.filter(item => item !== id);

    }

    localStorage.setItem(
        "abbyWishlist",
        JSON.stringify(wishlist)
    );

    const count = document.getElementById("wishCount");

    if (count) count.textContent = wishlist.length;

}


function showWishlist() {

    const container = document.getElementById("wishlistItems");

    if (!container) return;

    container.innerHTML = "";

    const saved = products.filter(product =>
        wishlist.includes(product.id)
    );

    if (saved.length === 0) {

        container.innerHTML = "<p>Your wishlist is empty.</p>";

    }

    saved.forEach(product => {

        container.innerHTML += `

            <div class="cart-item">

                <img src="${escapeHTML(product.image)}">

                <div>

                    <strong>${escapeHTML(product.name)}</strong>

                    <p>${money(product.price)}</p>

                    <button onclick="addToCart(${product.id})">
                        Add to bag
                    </button>

                    <button onclick="addWishlist(${product.id}); showWishlist();">
                        Remove
                    </button>

                </div>

            </div>

        `;

    });

    document.getElementById("wishlistModal")?.classList.add("show");

}


function closeWishlist() {

    document.getElementById("wishlistModal")?.classList.remove("show");

}


// ======================================
// CHECKOUT
// ======================================

function openCheckout() {

    if (cart.length === 0) {

        alert("Your shopping bag is empty.");

        return;

    }

    closeCart();

    document.getElementById("checkoutModal")?.classList.add("show");

}


function closeCheckout() {

    document.getElementById("checkoutModal")?.classList.remove("show");

}


let currentOrder = "";

let currentOrderSaved = false;


document.getElementById("checkoutForm")
    ?.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("customerName").value.trim();

        const phone = document.getElementById("customerPhone").value.trim();

        const address = document.getElementById("customerAddress").value.trim();

        const payment = document.getElementById("paymentMethod").value;

        const total = cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        const orderList = cart.map(item =>
            `${item.name} x ${item.quantity} = ${money(item.price * item.quantity)}`
        ).join("\n");

        const sendButton = document.getElementById("sendOrder");

        if (sendButton) sendButton.classList.add("hidden");

        currentOrderSaved = false;

        try {

            const { error } = await supabaseClient
                .from("orders")
                .insert([{

                    customer_name: name,

                    customer_phone: phone,

                    customer_address: address,

                    amount: total,

                    payment_method: payment,

                    status: "pending",

                    items: cart.map(item => ({

                        id: item.id,

                        name: item.name,

                        price: item.price,

                        quantity: item.quantity

                    }))

                }]);

            if (error) throw error;

            currentOrder = `

NEW GOD'S ABBY ORDER

Customer: ${name}

Phone: ${phone}

Address: ${address}

Products:
${orderList}

Total: ${money(total)}

Payment method: ${payment}

`;

            currentOrderSaved = true;

            const transfer = document.getElementById("transferDetails");

            if (payment === "Bank Transfer") {

                transfer?.classList.remove("hidden");

            } else {

                transfer?.classList.add("hidden");

            }

            sendButton?.classList.remove("hidden");

            alert("Your order has been saved! Continue to WhatsApp.");

        } catch (error) {

            console.error("Order saving error:", error);

            alert("We couldn't save your order. Please try again.");

        }

    });


// SEND ORDER TO WHATSAPP

document.getElementById("sendOrder")
    ?.addEventListener("click", function() {

        if (!currentOrderSaved) {

            alert("Please submit your checkout details first.");

            return;

        }

        const whatsappNumber = "2348082319929";

        const link = "https://wa.me/" + whatsappNumber +
            "?text=" + encodeURIComponent(currentOrder);

        window.open(link, "_blank");

    });


// ======================================
// MOBILE NAVIGATION
// ======================================

document.getElementById("menuToggle")
    ?.addEventListener("click", function() {

        document.getElementById("navigation")?.classList.toggle("show");

    });


document.querySelectorAll(".navigation a").forEach(link => {

    link.addEventListener("click", () => {

        document.getElementById("navigation")?.classList.remove("show");

    });

});


// ======================================
// AI CHAT DEMO
// ======================================

function toggleChat() {

    document.getElementById("chatBox")?.classList.toggle("show");

}


document.getElementById("chatButton")
    ?.addEventListener("click", toggleChat);


function sendMessage() {

    const input = document.getElementById("chatInput");

    if (!input) return;

    const message = input.value.trim();

    if (!message) return;

    const chat = document.getElementById("chatMessages");

    chat.innerHTML += `
        <div class="user-message">
            ${escapeHTML(message)}
        </div>
    `;

    input.value = "";

    chat.scrollTop = chat.scrollHeight;

    setTimeout(() => {

        const reply = getAIReply(message.toLowerCase());

        chat.innerHTML += `
            <div class="bot-message">${reply}</div>
        `;

        chat.scrollTop = chat.scrollHeight;

    }, 600);

}


document.getElementById("chatInput")
    ?.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {

            sendMessage();

        }

    });


// PREVENT HTML INJECTION

function escapeHTML(text) {

    const element = document.createElement("div");

    element.textContent = String(text ?? "");

    return element.innerHTML;

}


// AI CHAT RESPONSES

function getAIReply(message) {

    if (message.includes("hello") || message.includes("hi")) {

        return "Hello! Welcome to God's Abby. What beauty product are you looking for?";

    }

    if (message.includes("price") || message.includes("cost")) {

        return "You can see our product prices in the Shop section.";

    }

    if (message.includes("delivery")) {

        return "For delivery information, please contact our customer care team on WhatsApp.";

    }

    if (message.includes("order")) {

        return "Add your favourite products to your shopping bag and proceed to checkout.";

    }

    if (message.includes("hair")) {

        return "Check out our Hair Care collection in the Shop section.";

    }

    if (message.includes("skin")) {

        return "Check out our Skin Care collection in the Shop section.";

    }

    if (message.includes("payment") || message.includes("transfer")) {

        return "You can select Bank Transfer during checkout.";

    }

    if (message.includes("thank")) {

        return "You're welcome! Thank you for choosing God's Abby. ✨";

    }

    return "Thanks for messaging God's Abby! For more help, contact our customer care team.";

}


// ======================================
// START WEBSITE
// ======================================

updateCart();

document.getElementById("wishCount").textContent = wishlist.length;

loadProducts();