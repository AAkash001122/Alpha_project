$(function () {
  const $cartCount = $("#cartCount");
  const $year = $("#year");
  const $productsContainer = $("#products");
  const $cartSidebar = $("#cartSidebar");
  const $cartOverlay = $("#cartOverlay");
  const $cartItems = $("#cartItems");
  const $cartTotal = $("#cartTotal");

  let productsData = [];
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  $year.text(new Date().getFullYear());
  updateCartCount();
  updateCartSidebar();

  $.getJSON("products.json", function (data) {
    productsData = data;
    renderCategories(data);
  });

  function renderCategories(products) {
    const categories = [...new Set(products.map(p => p.category))];
    $productsContainer.empty();

    categories.forEach(cat => {
      const section = $(`
        <section class="mb-5">
          <h3 class="mb-3 fw-bold">${cat}</h3>
          <div class="row g-4 category-row" data-category="${cat}"></div>
        </section>
      `);
      $productsContainer.append(section);

      const row = section.find(".category-row");
      products.filter(p => p.category === cat).forEach(p => {
        let finalPrice = p.discount ? (p.price * (1 - p.discount/100)) : p.price;
        const card = `
          <div class="col-12 col-sm-6 col-md-4 col-lg-3">
            <div class="card product-card h-100">
              <img src="${p.image}" class="card-img-top product-img" alt="${p.name}" data-id="${p.id}" />
              <div class="card-body d-flex flex-column">
                <h5 class="card-title">${p.name}</h5>
                <p class="text-secondary small">${p.short}</p>
                <div class="mt-auto d-flex justify-content-between align-items-center">
                  <div>
                    <span class="product-price">$${finalPrice.toFixed(2)}</span>
                    ${p.discount ? `<span class="old-price ms-1">$${p.price.toFixed(2)}</span>` : ""}
                  </div>
                  <button class="btn btn-primary add-to-cart" data-id="${p.id}">Add</button>
                </div>
              </div>
            </div>
          </div>`;
        row.append(card);
      });
    });
  }

  function updateCartCount() { $cartCount.text(cart.length); }

  function updateCartSidebar() {
    $cartItems.empty();
    let total = 0;
    cart.forEach((p, i) => {
      let finalPrice = p.discount ? (p.price * (1 - p.discount/100)) : p.price;
      total += finalPrice;
      $cartItems.append(`
        <div class="cart-item d-flex align-items-center justify-content-between">
          <div class="d-flex align-items-center">
            <img src="${p.image}" alt="${p.name}" class="me-2"/>
            <div>
              <h6 class="mb-0">${p.name}</h6>
              <small class="text-muted">$${finalPrice.toFixed(2)}</small>
            </div>
          </div>
          <button class="btn btn-sm btn-danger remove-from-cart" data-index="${i}">✕</button>
        </div>
      `);
    });
    $cartTotal.text(total.toFixed(2));
    updateCartCount();
  }

  $(document).on("click", ".add-to-cart", function () {
    const id = $(this).data("id");
    const product = productsData.find(p => p.id === id);
    cart.push(product);
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartSidebar();
  });

  $(document).on("click", ".remove-from-cart", function () {
    const index = $(this).data("index");
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartSidebar();
  });


  $("#openCart").on("click", function () {
    $cartSidebar.addClass("active");
    $cartOverlay.addClass("active");
  });
  $("#closeCart, #cartOverlay").on("click", function () {
    $cartSidebar.removeClass("active");
    $cartOverlay.removeClass("active");
  });


  function searchProducts(query) {
    query = query.toLowerCase().trim();
    if (!query) {
      renderCategories(productsData);
      return;
    }

    const filtered = productsData.filter(p =>
      p.name.toLowerCase().includes(query) ||
      (p.short && p.short.toLowerCase().includes(query)) ||
      (p.description && p.description.toLowerCase().includes(query)) ||
      p.category.toLowerCase().includes(query)
    );

    if (filtered.length > 0) {
      renderCategories(filtered);
    } else {
      $("#products").html(`<h4 class="text-center text-muted">No products found</h4>`);
    }
  }


  $("#searchInput").on("input", function () {
    const query = $(this).val();
    searchProducts(query);
  });

  $("#searchInput").on("keypress", function (e) {
    if (e.which === 13) {
      e.preventDefault();
      const query = $(this).val();
      searchProducts(query);
    }
  });



  $(document).on("click", ".product-img", function () {
    const id = $(this).data("id");
    const product = productsData.find(p => p.id === id);
    let finalPrice = product.discount ? (product.price * (1 - product.discount/100)) : product.price;

    $("#modalTitle").text(product.name);
    $("#modalImage").attr("src", product.image).attr("alt", product.name);
    $("#modalDescription").text(product.description);
    $("#modalPrice").text(`$${finalPrice.toFixed(2)}`);
    if (product.discount) {
      $("#modalOldPrice").text(`$${product.price.toFixed(2)}`);
      $("#modalDiscount").text(`${product.discount}% OFF`);
    } else {
      $("#modalOldPrice").text("");
      $("#modalDiscount").text("");
    }

    $(".add-to-cart-modal").off("click").on("click", function () {
      cart.push(product);
      localStorage.setItem("cart", JSON.stringify(cart));
      updateCartSidebar();
      $("#productModal").modal("hide");
    });

    $("#productModal").modal("show");
  });
});
