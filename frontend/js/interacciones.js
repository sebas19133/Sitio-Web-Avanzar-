document.addEventListener("DOMContentLoaded", function () {
  // Resalta visualmente la opción activa del menú según la página actual.
  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".navbar .nav-link").forEach(function (link) {
    const target = link.getAttribute("href");
    if (target && target === current) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  const searchForm = document.querySelector(".blog-search");
  if (searchForm) {
    const input = searchForm.querySelector("input[type='search']");
    const posts = Array.from(document.querySelectorAll(".blog-post-card"));
    const categoryButtons = Array.from(document.querySelectorAll(".blog-categories [data-category]"));
    const postList = document.querySelector(".blog-main-row main");
    const articleDetails = Array.from(document.querySelectorAll(".blog-post-card .post-full"));
    const status = document.createElement("p");
    let selectedCategory = null;
    status.className = "blog-results-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    postList.appendChild(status);

    articleDetails.forEach(function (details) {
      const article = details.closest(".blog-post-card");
      details.addEventListener("toggle", function () {
        article.classList.toggle("is-expanded", details.open);
      });
    });

    function filterPosts() {
      const term = input.value.trim().toLocaleLowerCase();
      let visibleCount = 0;

      posts.forEach(function (post) {
        const matchesCategory =
          !selectedCategory || post.dataset.category === selectedCategory;
        const matchesSearch = !term || post.textContent.toLocaleLowerCase().includes(term);
        const isVisible = matchesCategory && matchesSearch;
        post.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      status.textContent = visibleCount
        ? `${visibleCount} ${visibleCount === 1 ? "publicación encontrada" : "publicaciones encontradas"}.`
        : "No se encontraron publicaciones con esos criterios.";
    }

    searchForm.addEventListener("submit", function (event) {
      event.preventDefault();
      filterPosts();
    });

    input.addEventListener("input", filterPosts);

    categoryButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        selectedCategory =
          selectedCategory === button.dataset.category ? null : button.dataset.category;
        categoryButtons.forEach(function (categoryButton) {
          const isSelected =
            selectedCategory !== null && categoryButton.dataset.category === selectedCategory;
          categoryButton.classList.toggle("active", isSelected);
          categoryButton.setAttribute("aria-pressed", String(isSelected));
        });
        filterPosts();
      });
    });

    filterPosts();
  }

  const contactForm = document.querySelector("#contactForm");
  if (contactForm) {
    const submitButton = contactForm.querySelector("button[type='submit']");
    const status = contactForm.querySelector("#formStatus");

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      status.textContent = "";
      status.className = "mt-3";
      submitButton.disabled = true;

      const formData = new FormData(contactForm);
      const payload = Object.fromEntries(formData.entries());
      const apiBaseUrl = (window.AVANZAR_API_BASE_URL || "").replace(/\/+$/, "");

      fetch(`${apiBaseUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(async function (response) {
          const result = await response.json().catch(function () {
            return {};
          });
          if (!response.ok) {
            throw new Error(result.message || "No se pudo enviar el mensaje. Inténtalo de nuevo más tarde.");
          }
          return result;
        })
        .then(function (result) {
          status.textContent = result.message;
          status.className = "alert alert-success mt-3";
          contactForm.reset();
        })
        .catch(function (error) {
          status.textContent = error.message || "No se pudo conectar con el servicio de correo. Inténtalo de nuevo.";
          status.className = "alert alert-danger mt-3";
        })
        .finally(function () {
          submitButton.disabled = false;
        });
    });
  }
});