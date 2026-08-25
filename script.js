// Initial Stock Data
const initialProducts = [
    { id: 1, name: "Deformed Steel Rebar 12mm", price: 145.00, category: "Steel", image: "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcSywaztGBypVojXhkjVojMJIScH9BwiQe6_DhaFnivQHpXW5817HECySEYG_wHkJGHWY3K9BfRdwKNKzyV0zXbjlUNjf7s5SRnh" },
    { id: 2, name: "Welded Mesh Ref 193", price: 850.00, category: "Steel", image: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=600&q=80" },
    { id: 3, name: "Industrial Angle Iron 50x50", price: 320.00, category: "Steel", image: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=600&q=80" }
];

let db;
const dbRequest = indexedDB.open("MandelaHardwareDB", 1);

dbRequest.onupgradeneeded = function(e) {
    db = e.target.result;
    if (!db.objectStoreNames.contains("products")) {
        db.createObjectStore("products", { keyPath: "id", autoIncrement: true });
    }
    if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "key" });
    }
};

dbRequest.onsuccess = function(e) {
    db = e.target.result;
    loadStoredData();
};

function loadStoredData() {
    const transaction = db.transaction(["products", "settings"], "readonly");
    const productStore = transaction.objectStore("products");
    const settingsStore = transaction.objectStore("settings");

    const getProducts = productStore.getAll();
    getProducts.onsuccess = function() {
        if (getProducts.result.length === 0) {
            seedInitialData();
        } else {
            renderCatalog(getProducts.result);
        }
    };

    const getLogo = settingsStore.get("logo");
    getLogo.onsuccess = function() {
        if (getLogo.result) {
            applyCustomLogo(getLogo.result.value);
        }
    };
}

function seedInitialData() {
    const tx = db.transaction("products", "readwrite");
    const store = tx.objectStore("products");
    initialProducts.forEach(item => store.add(item));
    tx.oncomplete = function() {
        loadStoredData();
    };
}

function renderCatalog(products) {
    const grid = document.getElementById("product-grid");
    grid.innerHTML = "";

    products.forEach(item => {
        const card = document.createElement("div");
        card.className = "product-card";
        
        const message = encodeURIComponent(`Hi Mandela Hardware & Steel, I'm interested in buying: ${item.name} priced at R${item.price}.`);
        const whatsappUrl = `https://wa.me/27643853764?text=${message}`;

        card.innerHTML = `
            <div class="image-container">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="product-details">
                <div>
                    <h3>${item.name}</h3>
                    <p class="product-price">R ${parseFloat(item.price).toFixed(2)}</p>
                </div>
                <a href="${whatsappUrl}" class="btn btn-whatsapp" target="_blank">
                    <i class="fa-brands fa-whatsapp"></i> Buy via WhatsApp
                </a>
            </div>
        `;
        grid.appendChild(card);
    });
}

/* Modal Controls */
function openAdminModal() { document.getElementById("admin-modal").style.display = "block"; }
function closeAdminModal() { document.getElementById("admin-modal").style.display = "none"; }

function authenticateAdmin() {
    const pwd = document.getElementById("admin-password").value;
    if (pwd === "admin123") {
        document.getElementById("admin-auth").classList.add("hidden");
        document.getElementById("admin-dashboard").classList.remove("hidden");
    } else {
        document.getElementById("auth-error").innerText = "Incorrect Password.";
    }
}

/* Image Base64 Handler */
let uploadedImageBase64 = "";
document.getElementById("prod-image").addEventListener("change", function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(evt) {
            uploadedImageBase64 = evt.target.result;
            document.getElementById("image-preview").innerHTML = `<small>Image Ready</small>`;
        };
        reader.readAsDataURL(file);
    }
});

function handleProductSubmit(e) {
    e.preventDefault();
    const name = document.getElementById("prod-name").value;
    const price = parseFloat(document.getElementById("prod-price").value);
    const category = document.getElementById("prod-category").value;
    const image = uploadedImageBase64 || "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=600&q=80";

    const newItem = { name, price, category, image };
    
    const tx = db.transaction("products", "readwrite");
    tx.objectStore("products").add(newItem);
    tx.oncomplete = function() {
        loadStoredData();
        closeAdminModal();
        alert("Stock item added successfully!");
    };
}

function uploadLogo() {
    const fileInput = document.getElementById("logo-file");
    if (fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(evt) {
            const logoData = evt.target.result;
            const tx = db.transaction("settings", "readwrite");
            tx.objectStore("settings").put({ key: "logo", value: logoData });
            tx.oncomplete = function() {
                applyCustomLogo(logoData);
                alert("Logo updated!");
            };
        };
        reader.readAsDataURL(fileInput.files[0]);
    }
}

function applyCustomLogo(logoSrc) {
    const container = document.getElementById("brand-logo-container");
    container.innerHTML = `<img src="${logoSrc}" alt="Mandela Hardware Logo"> <span class="brand-name">MANDELA HARDWARE & STEEL</span>`;
}