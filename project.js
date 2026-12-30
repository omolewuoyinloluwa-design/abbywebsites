// SUPABASE CONNECTION

const SUPABASE_URL = "https://vthjwqswjibsodzxifkc.supabase.co";

const SUPABASE_KEY = "sb_publishable_hGL6cTLOQonUN2jYiI8uVQ_fzcPQ2k";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
// GET PRODUCT ID

const urlParams = new URLSearchParams(window.location.search);

const productId = urlParams.get("id");
// LOAD PRODUCT DETAILS

async function loadProductDetails() {

    const container = document.getElementById("productDetails");

    if (!productId) {
        container.innerHTML = "<h2>Product not found.</h2>";
        return;
    }

    container.innerHTML = "<p>Loading product...</p>";

    const { data: product, error } = await supabaseClient
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();

    if (error || !product) {
        container.innerHTML = "<h2>Product not found.</h2>";
        console.error(error);
        return;
    } container.innerHTML = `
    <div class="product-details-card">

        <img src="${product.image_url || ''}" alt="${product.name}">

        <div class="product-details-info">

            <h1>${product.name}</h1>

            <h2>₦${Number(product.price).toLocaleString()}</h2>

            <p>${product.description || "No description available."}</p>

            <p>Category: ${product.category || "General"}</p>

            <a href="index.html">BACK TO SHOP</a>

        </div>

    </div>
`;

}
// START PRODUCT PAGE

loadProductDetails();