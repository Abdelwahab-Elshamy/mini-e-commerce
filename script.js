
// ===================== Filters =====================
const searchInput = document.querySelector("#searchInput");
const categoryFilter = document.querySelector("#categoryFilter");
const minPrice = document.querySelector("#minPrice");
const maxPrice = document.querySelector("#maxPrice");

// ===================== Sorting =====================
const sortPriceBtn = document.querySelector("#sortPriceBtn");
const sortRateBtn = document.querySelector("#sortRateBtn");
const sortNameBtn = document.querySelector("#sortNameBtn");
const sortButtons = document.querySelectorAll("[data-sort]");

// ===================== Products =====================
const productGrid = document.querySelector("#productGrid");
const productCards = document.querySelectorAll(".product-card");
const addToCartBtns = document.querySelectorAll(".add-to-cart-btn");

// ===================== Cart =====================
const cartDiv = document.querySelector(".cart-div");
const cartItems = document.querySelector("#cartItems");
const removeBtns = document.querySelectorAll(".remove-btn");
const totalQty = document.querySelector("#totalQty");
const totalPrice = document.querySelector("#totalPrice");

// ===================== Pagination =====================
const pagination = document.querySelector("#pagination");
const prevPageBtn = document.querySelector("#prevPageBtn");
const nextPageBtn = document.querySelector("#nextPageBtn");
const numericPagination = document.querySelector("#numericPagination");

// ===================== Product Modal =====================
const productModal = document.querySelector("#productModal");
const closeModalBtn = document.querySelector("#closeModalBtn");
const modalProductName = document.querySelector("#modalProductName");
const modalProductCategory = document.querySelector("#modalProductCategory");
const modalProductRate = document.querySelector("#modalProductRate");
const modalProductPrice = document.querySelector("#modalProductPrice");
const modalProductDescription = document.querySelector("#modalProductDescription");
const modalQuantity = document.querySelector("#modalQuantity");
const modalAddToCartBtn = document.querySelector("#modalAddToCartBtn");

// ========== Data ==========
let allProducts = [];
let cart = [];
let currentPage = 1;
const perPage = 8;
let currentSort = null;
// ========== Products ==========
function renderProducts(products) {
  productGrid.innerHTML = products
    .map(
      (product) => `
        <div class="product-card">
          <img src="${product.image}" alt="${product.title}" class="product-img" />
          <h3>${product.title}</h3>
          <p>Category: ${product.category}</p>
          <p>Rate: ${product.rating.rate}</p>
          <p>Price: $${product.price.toFixed(2)}</p>
          <button class="add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
        </div>
      `
    )
    .join("");



}

// ========== Pagination ==========

function getFilteredProducts() {
  const value = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value
  const min = Number(minPrice.value); 
  const max = maxPrice.value === "" ? Infinity : Number(maxPrice.value);
  
  return allProducts.filter((product)=>{
    const matchSearch   = product.title.trim().toLowerCase().includes(value)
    const matchCategory = !category || category =="all" ||product.category === category
    const matchPrice    = product.price  >=  min &&  product.price<=max
    return matchSearch &&  matchCategory &&matchPrice
  })


}
const comparePrice = (a, b) => a.price - b.price;            
const compareRate = (a, b) => b.rating.rate - a.rating.rate;  
const compareName = (a, b) => a.title.localeCompare(b.title);


function showPage() {
  const filtered = getFilteredProducts(); 
  if (currentSort) filtered.sort(currentSort); 
  const totalPages = Math.ceil(filtered.length / perPage );
  const start = (currentPage - 1) * perPage;

  renderProducts(filtered.slice(start, start + perPage));

  numericPagination.innerHTML = Array.from(
    { length: totalPages },
    (_, i) =>
      `<button data-page="${i + 1}" class="${i + 1 === currentPage ? "active" : ""}">${i + 1}</button>`
  ).join("");

  prevPageBtn.disabled = currentPage === 1;
  nextPageBtn.disabled = currentPage >= totalPages;

}

// ========== Cart ==========
function addToCart(productId) {
  const check = cart.find((el) => el.id === productId);

  if (check) {
    check.quantity++;
  } else {
    const product = allProducts.find((el) => el.id === productId);
    cart.push({ ...product, quantity: 1 });
  }

  renderCart();
}

function renderCart() {
  cartItems.innerHTML = cart
    .map(
      (el) => `
        <div class="cart-item">
          <img src="${el.image}" alt="${el.title}" width="60" />
          <div>
            <h4>${el.title}</h4>
            <p>$${el.price.toFixed(2)} x ${el.quantity}</p>
            <button class="remove-btn" data-id="${el.id}">Remove</button>
          </div>
        </div>
      `
    )
    .join("");

  const qty = cart.reduce((sum, el) => sum + el.quantity, 0);
  const total = cart.reduce((sum, el) => sum + el.price * el.quantity, 0);

  cartCount.textContent = qty;
  totalQty.textContent = qty;
  totalPrice.textContent = total.toFixed(2);
}

// ========== Events ==========
productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".add-to-cart-btn");
  if (!btn) return;
  addToCart(Number(btn.dataset.id));
});

cartItems.addEventListener("click", (e) => {
  const btn = e.target.closest(".remove-btn");
  if (!btn) return;
  cart = cart.filter((el) => el.id !== Number(btn.dataset.id));
  renderCart();
});

prevPageBtn.addEventListener("click", () => {
  currentPage--;
  showPage();
});

nextPageBtn.addEventListener("click", () => {
  currentPage++;
  showPage();
});

numericPagination.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-page]");
  if (!btn) return;
  currentPage = Number(btn.dataset.page);
  showPage();
});
searchInput.addEventListener("input", () => {
  currentPage = 1; 
  showPage();
});
categoryFilter.addEventListener("change",()=>{
  currentPage =1;
  showPage()
})
minPrice.addEventListener("input", () => {
  currentPage = 1;
  showPage();
});

maxPrice.addEventListener("input", () => {
  currentPage = 1;
  showPage();
});
sortPriceBtn.addEventListener("click", () => {
  currentSort = comparePrice;
  currentPage = 1;
  showPage();
});

sortRateBtn.addEventListener("click", () => {
  currentSort = compareRate;
  currentPage = 1;
  showPage();
});

sortNameBtn.addEventListener("click", () => {
  currentSort = compareName;
  currentPage = 1;
  showPage();
});
// ========== Fetch ==========
async function fetchProducts() {
  try {
    const response = await fetch("https://fakestoreapi.com/products");
    if (!response.ok) throw new Error(response.status);

    allProducts = await response.json();
    
    showPage();
  } catch (error) {
    console.error("Error fetching products:", error);
    productGrid.textContent = "Something went wrong";
  }
}

fetchProducts();

