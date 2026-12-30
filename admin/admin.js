// GOD'S ABBY ADMIN CONNECTION

const SUPABASE_URL = "https://vthjwqswjibsodzxifkc.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_hGL6cTLOQonUN2jYiI8uVQ_fzcPQ2kP";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);


// OWNER LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;
        const message = document.getElementById("loginMessage");

        message.textContent = "Checking login...";

        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

        if (error) {
            message.textContent = error.message;
            console.log(error);
            return;
        }

        if (data.user.app_metadata?.role !== "admin") {
            await supabaseClient.auth.signOut();
            message.textContent = "You do not have owner access.";
            return;
        }

        window.location.href = "dashbord.html";

    });
}


// PROTECT DASHBOARD
async function checkAdminAccess() {

    const dashboard = document.querySelector(".dashboard");

    if (!dashboard) return;

    const { data } = await supabaseClient.auth.getUser();

    if (!data.user) {
        window.location.href = "login.html";
        return;
    }

    if (data.user.app_metadata.role !== "admin") {
        await supabaseClient.auth.signOut();
        window.location.href = "login.html";
        return;
    }

    await loadDashboard();
    await loadProducts();
}


// LOAD DASHBOARD DATA
async function loadDashboard() {

    const { data: orders, error } = await supabaseClient
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Could not load orders:", error.message);
        return;
    }

    const paid = orders.filter(order => order.status === "paid");
    const pending = orders.filter(order => order.status === "pending");

    const sales = paid.reduce(
        (total, order) => total + Number(order.amount),
        0
    );

    document.getElementById("totalSales").textContent =
        "₦" + sales.toLocaleString("en-NG");

    document.getElementById("totalOrders").textContent = orders.length;
    document.getElementById("paidOrders").textContent = paid.length;
    document.getElementById("pendingOrders").textContent = pending.length;

    const table = document.getElementById("ordersTable");

    if (!table) return;

    if (orders.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="6">No orders available yet.</td>
            </tr>
        `;
        return;
    }

    table.innerHTML = "";

    orders.forEach(order => {

        const row = document.createElement("tr");

        const values = [
            order.id,
            order.customer_name,
            "₦" + Number(order.amount).toLocaleString("en-NG"),
            order.payment_method,
            order.status
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);
        });

        // ACTION COLUMN
        const actionCell = document.createElement("td");

        // STATUS DROPDOWN
        const statusSelect = document.createElement("select");

        ["pending", "paid", "completed", "cancelled"].forEach(status => {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status.toUpperCase();
            statusSelect.appendChild(option);
        });

        statusSelect.value = order.status;

        statusSelect.addEventListener("change", async function() {

            const newStatus = statusSelect.value;
            statusSelect.disabled = true;

            const { error } = await supabaseClient
                .from("orders")
                .update({ status: newStatus })
                .eq("id", order.id);

            if (error) {
                alert("Update failed: " + error.message);
                statusSelect.value = order.status;
                statusSelect.disabled = false;
                return;
            }

            alert("Order status updated successfully!");

            await loadDashboard();
        });

        // VIEW DETAILS BUTTON
        const viewButton = document.createElement("button");

        viewButton.textContent = "VIEW DETAILS";

        viewButton.addEventListener("click", function() {

            const products = (order.items || []).map(item =>
                `${item.name} x ${item.quantity} - ₦${Number(item.price * item.quantity).toLocaleString("en-NG")}`
            ).join("\n");

            alert(`
ORDER DETAILS

Order ID: ${order.id}

CUSTOMER
Name: ${order.customer_name}
Phone: ${order.customer_phone || "Not provided"}
Address: ${order.customer_address || "Not provided"}

PRODUCTS
${products || "No products listed"}

Total: ₦${Number(order.amount).toLocaleString("en-NG")}

Payment: ${order.payment_method}
Status: ${order.status}
            `);
        });

        actionCell.appendChild(statusSelect);
        actionCell.appendChild(document.createElement("br"));
        actionCell.appendChild(viewButton);

        row.appendChild(actionCell);

        table.appendChild(row);

    });
}


// =================================
// PRODUCT MANAGEMENT
// =================================


// LOAD PRODUCTS
async function loadProducts() {

    const table = document.getElementById("productsTable");

    if (!table) return;

    const { data: products, error } = await supabaseClient
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Could not load products:", error.message);
        table.innerHTML = `
            <tr><td colspan="4">Could not load products.</td></tr>
        `;
        return;
    }

    if (products.length === 0) {
        table.innerHTML = `
            <tr><td colspan="4">No products available yet.</td></tr>
        `;
        return;
    }

    table.innerHTML = "";

    products.forEach(product => {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = product.name;

        const priceCell = document.createElement("td");
        priceCell.textContent =
            "₦" + Number(product.price).toLocaleString("en-NG");

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = product.description || "";

        const actionCell = document.createElement("td");

        // EDIT BUTTON
        const editButton = document.createElement("button");
        editButton.textContent = "EDIT";

        editButton.addEventListener("click", async function() {

            const newName = prompt("Enter product name:", product.name);

            if (newName === null) return;

            const newPrice = prompt("Enter product price:", product.price);

            if (newPrice === null) return;

            const newImage = prompt("Enter product image URL:", product.image_url || "");

            if (newImage === null) return;

            const newDescription = prompt(
                "Enter product description:",
                product.description || ""
            );

            if (newDescription === null) return;

            if (!newName.trim() || Number(newPrice) <= 0 || !Number.isFinite(Number(newPrice))) {
                alert("Please enter a valid name and price.");
                return;
            }

            const { error } = await supabaseClient
                .from("products")
                .update({
                    name: newName.trim(),
                    price: Number(newPrice),
                    image_url: newImage.trim(),
                    description: newDescription.trim()
                })
                .eq("id", product.id);

            if (error) {
                alert("Could not edit product: " + error.message);
                return;
            }

            alert("Product updated successfully!");

            await loadProducts();

        });


        // DELETE BUTTON
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "DELETE";

        deleteButton.addEventListener("click", async function() {

            const confirmDelete = confirm(
                "Are you sure you want to delete " + product.name + "?"
            );

            if (!confirmDelete) return;

            const { error } = await supabaseClient
                .from("products")
                .delete()
                .eq("id", product.id);

            if (error) {
                alert("Could not delete product: " + error.message);
                return;
            }

            alert("Product deleted successfully!");

            await loadProducts();

        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(nameCell);
        row.appendChild(priceCell);
        row.appendChild(descriptionCell);
        row.appendChild(actionCell);

        table.appendChild(row);

    });

}


// ADD PRODUCT
const addProductButton = document.getElementById("addProductButton");

if (addProductButton) {

    addProductButton.addEventListener("click", async function() {

        const name = document.getElementById("productName").value.trim();

        const price = Number(document.getElementById("productPrice").value);
        const category = document.getElementById("productCategory").value;

        const image = document.getElementById("productImage").value.trim();

        const description = document.getElementById("productDescription").value.trim();

        if (!name || !price || price <= 0 || !category) {
            alert("Please enter a product name and a valid price.");
            return;
        }

        addProductButton.disabled = true;

        const { error } = await supabaseClient
            .from("products")
            .insert([{
                name: name,
price: price,
category: category,
image_url: image,
description: description
            }]);

        addProductButton.disabled = false;

        if (error) {
            alert("Could not add product: " + error.message);
            return;
        }

        alert("Product added successfully!");

        document.getElementById("productName").value = "";
        document.getElementById("productPrice").value = "";
        document.getElementById("productImage").value = "";
        document.getElementById("productDescription").value = "";

        await loadProducts();

    });

}


// LOGOUT
const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {

    logoutButton.addEventListener("click", async function() {

        await supabaseClient.auth.signOut();

        window.location.href = "login.html";

    });

}


// START
checkAdminAccess();