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
    const whatsappModal = document.querySelector("#contactWhatsAppModal");
    const whatsappLink = document.querySelector("#contactWhatsAppLink");
    const contactStatus = document.querySelector("#contactFormStatus");
    const submitButton = contactForm.querySelector("button[type='submit']");
    const validationMessages = {
      email: {
        typeMismatch: "Ingresa un correo electrónico válido, por ejemplo nombre@dominio.com."
      }
    };
    const requiredFields = contactForm.querySelectorAll("[required]");

    requiredFields.forEach(function (field) {
      function updateValidationMessage() {
        const messages = validationMessages[field.name];
        const message = messages && field.validity.typeMismatch ? messages.typeMismatch : "";

        field.setCustomValidity(message);
      }

      field.addEventListener("input", updateValidationMessage);
      field.addEventListener("change", updateValidationMessage);
      updateValidationMessage();
    });

    contactForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const emailField = contactForm.elements.email;
      if (emailField.validity.typeMismatch) {
        emailField.reportValidity();
        return;
      }
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const formData = new FormData(contactForm);
      const phone = formData.get("phone");
      const subjectLabels = {
        credito: "Crédito",
        informacion: "Información",
        otro: "Otro"
      };
      const subject = subjectLabels[formData.get("subject")] || "Información";
      const message = [
        "Hola, quiero recibir información.",
        "",
        `Nombre: ${formData.get("firstName")} ${formData.get("lastName")}`,
        `Correo: ${formData.get("email")}`,
        `Teléfono: ${phone}`,
        `Asunto: ${subject}`,
        "",
        "Mensaje:",
        formData.get("message")
      ].join("\n");
      const whatsappUrl = `https://wa.me/573159906847?text=${encodeURIComponent(message)}`;
      const payload = Object.fromEntries(formData.entries());
      payload.whatsapp = phone;

      if (whatsappLink) {
        whatsappLink.href = whatsappUrl;
      }

      if (submitButton) {
        submitButton.disabled = true;
      }
      if (contactStatus) {
        contactStatus.textContent = "Guardando tu solicitud...";
      }

      try {
        const apiBaseUrl = window.AVANZAR_API_BASE_URL || "";
        const response = await fetch(`${apiBaseUrl}/api/contact`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`Contact submission failed with status ${response.status}.`);
        }

        if (contactStatus) {
          contactStatus.textContent = "Solicitud guardada. Continúa por WhatsApp para enviarla.";
        }
      } catch (error) {
        console.error("No se pudo guardar la solicitud de contacto.", error);
        if (contactStatus) {
          contactStatus.textContent =
            "No pudimos guardar tu solicitud. Inténtalo de nuevo más tarde.";
        }
        return;
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
        }
      }

      if (whatsappModal && window.bootstrap && window.bootstrap.Modal) {
        window.bootstrap.Modal.getOrCreateInstance(whatsappModal).show();
      } else {
        window.location.assign(whatsappUrl);
      }
    });
  }
});