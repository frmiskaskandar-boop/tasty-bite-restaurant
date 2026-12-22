document.addEventListener("DOMContentLoaded", function () {
  // 1. Array w Variable-akan (lagal localStorage bo away la bashakani tr namenetawa)
  let cartName = [];
  let cartPrice = [];
  let cartQty = [];
  let total = 0;

  if (localStorage.getItem("my_cart_name")) {
    cartName = JSON.parse(localStorage.getItem("my_cart_name"));
    cartPrice = JSON.parse(localStorage.getItem("my_cart_price"));
    cartQty = JSON.parse(localStorage.getItem("my_cart_qty"));
  }

  function saveToStorage() {
    localStorage.setItem("my_cart_name", JSON.stringify(cartName));
    localStorage.setItem("my_cart_price", JSON.stringify(cartPrice));
    localStorage.setItem("my_cart_qty", JSON.stringify(cartQty));
  }

  // 2. Dizayni jwani Sabata (CSS)
  let style = document.createElement("style");
  style.innerHTML = `
    .auto-add-btn {
      background-color: #28a745; color: white; border: none; padding: 6px 12px;
      border-radius: 5px; cursor: pointer; font-weight: bold; margin: 6px auto;
      display: block; width: 80%; font-family: inherit; transition: 0.2s; font-size: 13px;
    }
    .auto-add-btn:hover { background-color: #218838; transform: scale(1.03); }
    #floating-cart-btn {
      position: fixed; bottom: 20px; left: 20px; background: #ff5722; color: white;
      border: none; padding: 14px 22px; border-radius: 50px; font-size: 16px;
      font-weight: bold; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.3); z-index: 99999;
    }
    #cart-sidebar {
      position: fixed; top: 0; left: -360px; width: 340px; height: 100vh;
      background: #fff; box-shadow: 4px 0 15px rgba(0,0,0,0.3); z-index: 100000;
      transition: left 0.3s ease; display: flex; flex-direction: column;
      direction: rtl; font-family: Tahoma, Arial, sans-serif; color: #333;
    }
    #cart-sidebar.open { left: 0; }
    .cart-header { background: #222; color: #fff; padding: 15px; display: flex; justify-content: space-between; align-items: center; }
    .cart-items { flex: 1; overflow-y: auto; padding: 15px; }
    .cart-item { border-bottom: 1px solid #eee; padding: 10px 0; display: flex; justify-content: space-between; align-items: center; }
    .qty-controls button {
      background: #eee; border: none; width: 26px; height: 26px; font-weight: bold;
      cursor: pointer; border-radius: 4px; margin: 0 3px;
    }
    .del-btn { background: #dc3545 !important; color: white; }
    .cart-footer { padding: 15px; border-top: 2px solid #eee; background: #f9f9f9; }
    .price-row { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 15px; }
    .checkout-btn {
      width: 100%; padding: 12px; background: #28a745; color: white; border: none;
      border-radius: 6px; font-size: 16px; font-weight: bold; cursor: pointer; margin-top: 10px;
    }
  `;
  document.head.appendChild(style);

  // 3. Drustkrdni Rûkari Sabata
  let cartHTML = `
    <button id="floating-cart-btn" type="button">Sabata (<span id="cart-count">0</span>)</button>
    <div id="cart-sidebar">
      <div class="cart-header">
        <h3 style="margin:0;">Sabatay Dawakari</h3>
        <button id="close-cart" type="button" style="background:none;border:none;color:white;font-size:20px;cursor:pointer;">X</button>
      </div>
      <div class="cart-items" id="cart-items-list"></div>
      <div class="cart-footer">
        <div class="price-row">
          <span>Pesh Discount:</span>
          <span><b id="before-discount">0</b> IQD</span>
        </div>
        <div class="price-row" style="color:#dc3545;">
          <span>Discount:</span>
          <span><b id="discount-val">0</b> IQD</span>
        </div>
        <hr style="border:0; border-top:1px solid #ddd; margin:8px 0;">
        <div class="price-row" style="font-size:18px; font-weight:bold; color:#28a745;">
          <span>Koy Gshti:</span>
          <span><span id="cart-total">0</span> IQD</span>
        </div>
        <button class="checkout-btn" id="checkout-btn" type="button">Tawawkrdni Dawakari</button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", cartHTML);

  // 4. Function bo krdnawa w daxstni sabata
  function openCart() {
    document.getElementById("cart-sidebar").classList.add("open");
  }

  function closeCart() {
    document.getElementById("cart-sidebar").classList.remove("open");
  }

  document.getElementById("floating-cart-btn").onclick = openCart;
  document.getElementById("close-cart").onclick = closeCart;

  // 5. Ziadkrdni dugmay "+ Ziadkrdn bo Sabata" bo hamu xwardnakan
  let allItems = document.querySelectorAll("li");
  for (let i in allItems) {
    let li = allItems[i];
    if (li.nodeType === 1) {
      if (!li.closest("header") && !li.closest("#navbar")) {
        let img = li.querySelector("img");
        let btns = li.querySelectorAll("button");

        if (img && btns.length >= 2) {
          let name = btns[0].innerText;
          let priceText = btns[1].innerText;
          let price = Number(priceText.replace(/[^0-9]/g, ""));

          if (price > 0) {
            let btn = document.createElement("button");
            btn.className = "auto-add-btn";
            btn.innerHTML = "+ Ziadkrdn bo Sabata";
            btn.type = "button";
            btn.onclick = function (e) {
              e.preventDefault();
              addToCart(name, price);
            };

            let centerTag = li.querySelector("center");
            if (centerTag) {
              centerTag.appendChild(btn);
            } else {
              li.appendChild(btn);
            }
          }
        }
      }
    }
  }

  // 6. Function bo ziadkrdni xwardn bo naw Array
  function addToCart(name, price) {
    let found = false;

    for (let i in cartName) {
      if (cartName[i] === name) {
        cartQty[i] = cartQty[i] + 1;
        found = true;
      }
    }

    if (found === false) {
      cartName.push(name);
      cartPrice.push(price);
      cartQty.push(1);
    }

    saveToStorage();
    showCart();
    openCart();
  }

  // 7. Function bo ziadkrdn, kamkrdn, w srinaway xwardn
  window.changeQty = function (index, amount) {
    cartQty[index] = cartQty[index] + amount;
    if (cartQty[index] <= 0) {
      cartName.splice(index, 1);
      cartPrice.splice(index, 1);
      cartQty.splice(index, 1);
    }
    saveToStorage();
    showCart();
  };

  window.removeItem = function (index) {
    cartName.splice(index, 1);
    cartPrice.splice(index, 1);
    cartQty.splice(index, 1);
    saveToStorage();
    showCart();
  };

  // 8. Function bo pishandani sabata w hazharkrdni Discount
  function showCart() {
    let list = document.getElementById("cart-items-list");
    list.innerHTML = "";
    total = 0;
    let totalQty = 0;

    if (cartName.length === 0) {
      list.innerHTML = "<p style='text-align:center;color:#888;'>Sabatakat batala</p>";
    } else {
      for (let i in cartName) {
        total = total + (cartPrice[i] * cartQty[i]);
        totalQty = totalQty + cartQty[i];

        list.innerHTML += `
          <div class="cart-item">
            <div>
              <strong>${cartName[i]}</strong><br>
              <small>${cartPrice[i]} IQD</small>
            </div>
            <div class="qty-controls">
              <button type="button" onclick="changeQty(${i}, 1)">+</button>
              <span>${cartQty[i]}</span>
              <button type="button" onclick="changeQty(${i}, -1)">-</button>
              <button type="button" class="del-btn" onclick="removeItem(${i})">X</button>
            </div>
          </div>
        `;
      }
    }

    // Marjakani Discount ba if / else if
    let discount = 0;
    if (total >= 50000) {
      discount = 10000;
    } else if (total >= 30000) {
      discount = 10000;
    } else if (total >= 25000) {
      discount = 5000;
    } else if (total >= 20000) {
      discount = 5000;
    } else if (total >= 15000) {
      discount = 3000;
    }

    let finalTotal = total - discount;

    document.getElementById("before-discount").innerHTML = total;
    document.getElementById("discount-val").innerHTML = discount;
    document.getElementById("cart-total").innerHTML = finalTotal;
    document.getElementById("cart-count").innerHTML = totalQty;
  }

  // 9. Function bo tawawkrdni dawakari
  document.getElementById("checkout-btn").onclick = function () {
    if (cartName.length === 0) {
      alert("Sabatakat batala!");
      return;
    }

    let peshDiscount = document.getElementById("before-discount").innerHTML;
    let discountAmount = document.getElementById("discount-val").innerHTML;
    let finalPrice = document.getElementById("cart-total").innerHTML;

    alert(
      "Dawakariyakat ba sarkawtuyi tomarkra!\n" +
      "Pesh Discount: " + peshDiscount + " IQD\n" +
      "Discount: " + discountAmount + " IQD\n" +
      "Koy Gshti: " + finalPrice + " IQD"
    );

    cartName = [];
    cartPrice = [];
    cartQty = [];
    saveToStorage();
    showCart();
    closeCart();
  };

  // 10. Function bo Search
  let searchInput = document.querySelector("#search input");
  let searchBtn = document.getElementById("search_btn");
  let searchForm = document.querySelector("#search form, #search from");

  function searchFood(e) {
    if (e) {
      e.preventDefault();
    }
    let text = searchInput.value.toLowerCase();

    for (let i in allItems) {
      let li = allItems[i];
      if (li.nodeType === 1 && !li.closest("header") && !li.closest("#navbar")) {
        let itemText = li.innerText.toLowerCase();
        if (itemText.includes(text)) {
          li.style.display = "block";
        } else {
          li.style.display = "none";
        }
      }
    }
  }

  if (searchInput) {
    searchInput.onkeyup = searchFood;
  }
  if (searchBtn) {
    searchBtn.type = "button";
    searchBtn.onclick = searchFood;
  }
  if (searchForm) {
    searchForm.onsubmit = searchFood;
  }

  showCart();
});