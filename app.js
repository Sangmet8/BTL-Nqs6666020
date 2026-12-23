// ================= DỮ LIỆU SẢN PHẨM =================
// Muốn thêm mẫu mới thì thêm 1 dòng vào mảng này.
// Có ảnh thật thì thay "icon" bằng: img: "images/ten-anh.jpg"
const products = [
  { id: 1, name: "Áo thun basic", category: "Áo", price: 150000, icon: "", bg: "#fde2e4", colors: ["Trắng", "Đen", "Hồng"], sizes: ["S","M","L","XL"], desc: "Cotton 100%, thoáng mát, dễ phối đồ.", featured: true },
  { id: 2, name: "Sơ mi công sở", category: "Áo", price: 280000, icon: "", bg: "#e2ece9", colors: ["Trắng", "Xanh nhạt"], sizes: ["S","M","L"], desc: "Chất kate lụa, ít nhăn, phù hợp đi làm." },
  { id: 3, name: "Quần jean ống rộng", category: "Quần", price: 350000, icon: "", bg: "#dbe7f5", colors: ["Xanh đậm", "Xanh nhạt"], sizes: ["26","27","28","29","30"], desc: "Form rộng hack dáng, vải jean co giãn nhẹ.", featured: true },
  { id: 4, name: "Quần short kaki", category: "Quần", price: 190000, icon: "", bg: "#f6ead7", colors: ["Be", "Đen"], sizes: ["S","M","L"], desc: "Kaki mềm, năng động cho ngày hè." },
  { id: 5, name: "Váy hoa nhí", category: "Váy", price: 320000, icon: "", bg: "#fce1ef", colors: ["Hồng", "Vàng"], sizes: ["S","M","L"], desc: "Voan hoa nhí nhẹ nhàng, nữ tính.", featured: true },
  { id: 6, name: "Chân váy xếp ly", category: "Váy", price: 230000, icon: "", bg: "#ece4f7", colors: ["Đen", "Xám"], sizes: ["S","M"], desc: "Xếp ly dáng dài, dễ phối áo." },
  { id: 7, name: "Áo khoác bomber", category: "Áo khoác", price: 450000, icon: "", bg: "#e6e6e6", colors: ["Đen", "Rêu"], sizes: ["M","L","XL"], desc: "Hai lớp, giữ ấm tốt cho mùa đông.", featured: true },
  { id: 8, name: "Áo len cổ lọ", category: "Áo", price: 260000, icon: "", bg: "#f9e8d8", colors: ["Kem", "Nâu"], sizes: ["S","M","L"], desc: "Len mềm, không xù, ấm áp." },
];

// ================= LOCAL STORAGE =================
// Lưu ý: đây là bản demo, dữ liệu lưu trong trình duyệt (localStorage).
// Web thật cần backend + database để bảo mật mật khẩu.
const load = (key, def) => JSON.parse(localStorage.getItem(key)) ?? def;
const save = (key, val) => localStorage.setItem(key, JSON.stringify(val));

let users = load("users", []);
let currentUser = load("currentUser", null);
let cart = load("cart", []);
let orders = load("orders", []);

let selectedProduct = null, selectedColor = null, selectedSize = null;

// ================= TIỆN ÍCH =================
const money = n => n.toLocaleString("vi-VN") + "đ";

function toast(text) {
  const t = document.getElementById("toast");
  t.textContent = text;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2000);
}

function showPage(name) {
  if (name === "history" && !currentUser) {
    toast("Vui lòng đăng nhập để xem lịch sử mua hàng");
    name = "login";
  }
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById("page-" + name).classList.add("active");
  if (name === "history") renderHistory();
  window.scrollTo(0, 0);
}

function closeModal(id) { document.getElementById(id).classList.remove("show"); }

// ================= HIỂN THỊ SẢN PHẨM =================
function cardHTML(p) {
  const image = p.img
    ? `<img src="${p.img}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover">`
    : p.icon;
  return `
    <div class="card" onclick="openProduct(${p.id})">
      <div class="card-img" style="background:${p.bg}">${image}</div>
      <div class="card-body">
        <h4>${p.name}</h4>
        <span class="cat">${p.category}</span>
        <p class="price">${money(p.price)}</p>
      </div>
    </div>`;
}

function renderFeatured() {
  document.getElementById("featuredGrid").innerHTML =
    products.filter(p => p.featured).map(cardHTML).join("");
}

function renderShop() {
  const keyword = document.getElementById("searchInput").value.toLowerCase();
  const cat = document.getElementById("categorySelect").value;
  const sort = document.getElementById("sortSelect").value;

  let list = products.filter(p =>
    p.name.toLowerCase().includes(keyword) && (cat === "all" || p.category === cat)
  );
  if (sort === "asc") list.sort((a, b) => a.price - b.price);
  if (sort === "desc") list.sort((a, b) => b.price - a.price);

  document.getElementById("shopGrid").innerHTML = list.length
    ? list.map(cardHTML).join("")
    : `<p class="empty">Không tìm thấy mẫu phù hợp.</p>`;
}

// ================= CHI TIẾT MẪU =================
function openProduct(id) {
  selectedProduct = products.find(p => p.id === id);
  selectedColor = selectedSize = null;
  const p = selectedProduct;

  const img = document.getElementById("detailImg");
  img.style.background = p.bg;
  img.innerHTML = p.img ? `<img src="${p.img}" style="width:100%;height:100%;object-fit:cover;border-radius:12px">` : p.icon;

  document.getElementById("detailName").textContent = p.name;
  document.getElementById("detailPrice").textContent = money(p.price);
  document.getElementById("detailDesc").textContent = p.desc;
  document.getElementById("qtyInput").value = 1;

  document.getElementById("colorOptions").innerHTML =
    p.colors.map(c => `<button class="opt" onclick="pickOption(this,'color','${c}')">${c}</button>`).join("");
  document.getElementById("sizeOptions").innerHTML =
    p.sizes.map(s => `<button class="opt" onclick="pickOption(this,'size','${s}')">${s}</button>`).join("");

  document.getElementById("productModal").classList.add("show");
}

function pickOption(btn, type, value) {
  btn.parentElement.querySelectorAll(".opt").forEach(b => b.classList.remove("selected"));
  btn.classList.add("selected");
  if (type === "color") selectedColor = value; else selectedSize = value;
}

// ================= GIỎ HÀNG =================
function addToCart() {
  if (!selectedColor || !selectedSize) return toast("Vui lòng chọn màu và size");
  const qty = Math.max(1, parseInt(document.getElementById("qtyInput").value) || 1);

  const existing = cart.find(i => i.id === selectedProduct.id && i.color === selectedColor && i.size === selectedSize);
  if (existing) existing.qty += qty;
  else cart.push({ id: selectedProduct.id, name: selectedProduct.name, price: selectedProduct.price, color: selectedColor, size: selectedSize, qty });

  save("cart", cart);
  updateCartCount();
  closeModal("productModal");
  toast("Đã thêm vào giỏ hàng 🛒");
}

function updateCartCount() {
  document.getElementById("cartCount").textContent = cart.reduce((s, i) => s + i.qty, 0);
}

function openCart() {
  renderCart();
  document.getElementById("cartModal").classList.add("show");
}

function renderCart() {
  const box = document.getElementById("cartItems");
  if (!cart.length) {
    box.innerHTML = `<p class="empty">Giỏ hàng trống</p>`;
  } else {
    box.innerHTML = cart.map((i, idx) => `
      <div class="cart-item">
        <div>
          <b>${i.name}</b><br>
          <small>${i.color} / Size ${i.size} – ${money(i.price)}</small>
        </div>
        <div>
          <button onclick="changeQty(${idx},-1)">−</button>
          ${i.qty}
          <button onclick="changeQty(${idx},1)">+</button>
          <button onclick="removeItem(${idx})">🗑</button>
        </div>
      </div>`).join("");
  }
  document.getElementById("cartTotal").textContent = money(cart.reduce((s, i) => s + i.price * i.qty, 0));
}

function changeQty(idx, d) {
  cart[idx].qty += d;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  save("cart", cart); updateCartCount(); renderCart();
}

function removeItem(idx) {
  cart.splice(idx, 1);
  save("cart", cart); updateCartCount(); renderCart();
}

function checkout() {
  if (!cart.length) return toast("Giỏ hàng đang trống");
  if (!currentUser) {
    closeModal("cartModal");
    toast("Vui lòng đăng nhập để thanh toán");
    return showPage("login");
  }
  const order = {
    code: "DH" + Date.now().toString().slice(-6),
    user: currentUser.username,
    date: new Date().toLocaleString("vi-VN"),
    items: [...cart],
    total: cart.reduce((s, i) => s + i.price * i.qty, 0),
    status: "Đang xử lý",
  };
  orders.unshift(order);
  save("orders", orders);
  cart = []; save("cart", cart); updateCartCount();
  closeModal("cartModal");
  toast("Đặt hàng thành công! Mã đơn: " + order.code);
  showPage("history");
}

// ================= LỊCH SỬ MUA HÀNG =================
function renderHistory() {
  const mine = orders.filter(o => o.user === currentUser.username);
  document.getElementById("historyList").innerHTML = mine.length
    ? mine.map(o => `
      <div class="order">
        <div class="order-head">
          <span>Mã đơn: ${o.code}</span>
          <span>${o.date}</span>
          <span class="status">${o.status}</span>
        </div>
        <ul>${o.items.map(i => `<li>${i.name} (${i.color}, ${i.size}) × ${i.qty} – ${money(i.price * i.qty)}</li>`).join("")}</ul>
        <p class="total">Tổng: ${money(o.total)}</p>
      </div>`).join("")
    : `<p class="empty">Bạn chưa có đơn hàng nào.</p>`;
}

// ================= ĐĂNG NHẬP / ĐĂNG KÝ =================
function switchTab(tab) {
  const isLogin = tab === "login";
  document.getElementById("loginForm").classList.toggle("hidden", !isLogin);
  document.getElementById("registerForm").classList.toggle("hidden", isLogin);
  document.getElementById("tabLogin").classList.toggle("active", isLogin);
  document.getElementById("tabRegister").classList.toggle("active", !isLogin);
  document.getElementById("authMsg").textContent = "";
}

function register(e) {
  e.preventDefault();
  const name = document.getElementById("regName").value.trim();
  const username = document.getElementById("regUser").value.trim();
  const password = document.getElementById("regPass").value;
  if (users.some(u => u.username === username)) {
    document.getElementById("authMsg").textContent = "Tên đăng nhập đã tồn tại";
    return;
  }
  users.push({ name, username, password });
  save("users", users);
  e.target.reset();
  switchTab("login");
  document.getElementById("authMsg").textContent = "Đăng ký thành công! Mời bạn đăng nhập.";
}

function login(e) {
  e.preventDefault();
  const username = document.getElementById("loginUser").value.trim();
  const password = document.getElementById("loginPass").value;
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) {
    document.getElementById("authMsg").textContent = "Sai tên đăng nhập hoặc mật khẩu";
    return;
  }
  currentUser = { name: user.name, username: user.username };
  save("currentUser", currentUser);
  e.target.reset();
  renderUserBox();
  toast("Xin chào " + user.name + " 👋");
  showPage("home");
}

function logout() {
  currentUser = null;
  localStorage.removeItem("currentUser");
  renderUserBox();
  toast("Đã đăng xuất");
  showPage("home");
}

function renderUserBox() {
  document.getElementById("userBox").innerHTML = currentUser
    ? `👤 ${currentUser.name} <button onclick="logout()">Đăng xuất</button>`
    : `<button onclick="showPage('login')">Đăng nhập</button>`;
}

// Đóng popup khi bấm ra ngoài
window.onclick = e => { if (e.target.classList.contains("modal")) e.target.classList.remove("show"); };

// ================= KHỞI ĐỘNG =================
renderFeatured();
renderShop();
renderUserBox();
updateCartCount();
