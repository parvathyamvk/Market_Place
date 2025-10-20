const API_URL = "http://127.0.0.1:5000";

// ---------------- LOGIN ----------------
function login() {
    let email = document.getElementById("email").value;

    if (email.endsWith("@cec.edu")) {
        // Register user in backend
        fetch(`${API_URL}/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: email.split("@")[0],
                email: email,
                contact: "NA"
            })
        });

        localStorage.setItem("loggedInSeller", email);
        alert("Login successful!");
        window.location.href = "home.html";
    } else {
        alert("Use your college email to log in.");
    }
}

function logout() {
    localStorage.removeItem("loggedInSeller");
    window.location.href = "index.html";
}

// ---------------- SELL ----------------
document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("sell-form")) {
        document.getElementById("sell-form").addEventListener("submit", function (e) {
            e.preventDefault();

            let loggedInSeller = localStorage.getItem("loggedInSeller");
            if (!loggedInSeller) {
                alert("Please log in first.");
                return;
            }

            let sellerName = document.getElementById("seller-name").value;
            let sellerContact = document.getElementById("seller-contact").value;
            let itemName = document.getElementById("item-name").value;
            let itemPrice = document.getElementById("item-price").value;
            let itemImageInput = document.getElementById("item-image").files[0];

            let reader = new FileReader();
            reader.onload = function (event) {
                let itemImage = event.target.result;

                fetch(`${API_URL}/add_item`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        sellerEmail: loggedInSeller,
                        sellerName: sellerName,
                        sellerContact: sellerContact,
                        name: itemName,
                        price: itemPrice,
                        image: itemImage
                    })
                })
                .then(res => res.json())
                .then(data => {
                    alert(data.message);
                    window.location.href = "home.html";
                });
            };
            reader.readAsDataURL(itemImageInput);
        });
    }
});

// ---------------- LOAD ITEMS ----------------
document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("items-container")) {
        fetch(`${API_URL}/items`)
            .then(res => res.json())
            .then(items => {
                let container = document.getElementById("items-container");
                let loggedInSeller = localStorage.getItem("loggedInSeller");
                container.innerHTML = "";

                items.forEach(item => {
                    let div = document.createElement("div");
                    div.classList.add("item");

                    div.innerHTML = `
                        <img src="${item.image}" alt="${item.name}" class="item-image">
                        <p><strong>${item.name}</strong></p>
                        <p>Price: ₹${item.price}</p>
                        <button onclick="showSellerInfo('${item.seller_name}', '${item.seller_contact}', '${item.seller_email}')">View Seller</button>
                        ${loggedInSeller === item.seller_email ? `<button onclick="deleteItem(${item.id})">Delete</button>` : ""}
                    `;

                    container.appendChild(div);
                });
            });
    }
});

// ---------------- SHOW SELLER ----------------
function showSellerInfo(name, contact, email) {
    alert(`Seller: ${name}\nContact: ${contact}\nEmail: ${email}`);
}

// ---------------- DELETE ITEM ----------------
function deleteItem(id) {
    fetch(`${API_URL}/delete_item/${id}`, { method: "DELETE" })
        .then(res => res.json())
        .then(data => {
            alert(data.message);
            location.reload();
        });
}

// ---------------- REQUEST ITEM ----------------
document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("request-form")) {
        document.getElementById("request-form").addEventListener("submit", function (e) {
            e.preventDefault();

            let loggedInSeller = localStorage.getItem("loggedInSeller");
            let itemName = document.getElementById("request-item").value;

            fetch(`${API_URL}/add_request`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    requesterEmail: loggedInSeller,
                    itemName: itemName
                })
            })
            .then(res => res.json())
            .then(data => {
                alert(data.message);
                document.getElementById("request-form").reset();
            });
        });
    }
});
