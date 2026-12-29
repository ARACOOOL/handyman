(() => {
  const root = document.documentElement;
  root.classList.add("js");
  const themeButton = document.querySelector(".theme-toggle");
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  let preference;
  try {
    preference = localStorage.getItem("lion-theme");
  } catch {}
  if (preference === "light" || preference === "dark")
    root.dataset.theme = preference;
  const updateTheme = () => {
    const dark = root.dataset.theme
      ? root.dataset.theme === "dark"
      : scheme.matches;
    themeButton.setAttribute(
      "aria-label",
      `Switch to ${dark ? "light" : "dark"} mode`,
    );
    themeButton.innerHTML = `<i class="ph ph-${dark ? "sun" : "moon"}" aria-hidden="true"></i>`;
    document.querySelector('meta[name="theme-color"]').content = dark
      ? "#1b211d"
      : "#f6f7f4";
  };
  updateTheme();
  scheme.addEventListener("change", updateTheme);
  themeButton.addEventListener("click", () => {
    const dark = root.dataset.theme
      ? root.dataset.theme === "dark"
      : scheme.matches;
    root.dataset.theme = dark ? "light" : "dark";
    try {
      localStorage.setItem("lion-theme", root.dataset.theme);
    } catch {}
    updateTheme();
  });

  const menuButton = document.querySelector(".menu-toggle");
  if (!menuButton) return;
  const navigation = document.querySelector("#navigation");
  const closeMenu = () => {
    navigation.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
  };
  menuButton.addEventListener("click", (event) => {
    const open = navigation.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute(
      "aria-label",
      `${open ? "Close" : "Open"} navigation`,
    );
    if (open && event.detail === 0) navigation.querySelector("a").focus();
  });
  navigation
    .querySelectorAll("a")
    .forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !navigation.classList.contains("is-open")) return;
    const restoreFocus = navigation.contains(document.activeElement);
    closeMenu();
    if (restoreFocus) menuButton.focus();
  });
  matchMedia("(min-width: 768px)").addEventListener("change", closeMenu);

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("is-pending");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    document.querySelectorAll(".reveal").forEach((el) => {
      el.classList.add("is-pending");
      observer.observe(el);
    });
    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) {
        observer.disconnect();
        document
          .querySelectorAll(".is-pending")
          .forEach((el) => el.classList.remove("is-pending"));
      }
    });
  }

  const track = document.querySelector("#testimonials-track");
  if (track) {
    const carousel = track.closest(".testimonials-carousel");
    const cards = [...track.querySelectorAll(".testimonial")];
    const controls = carousel.querySelector(".testimonials-controls");
    const previous = controls.querySelector('[data-direction="-1"]');
    const next = controls.querySelector('[data-direction="1"]');
    const status = controls.querySelector(".testimonials-status");
    const cardStep = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const updateCarousel = () => {
      const step = cardStep();
      const first = Math.round(track.scrollLeft / step);
      const visible = Math.max(
        1,
        Math.round((track.clientWidth + step - cards[0].offsetWidth) / step),
      );
      previous.disabled = track.scrollLeft < 2;
      next.disabled =
        track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
      const label = `Testimonials ${first + 1} to ${Math.min(cards.length, first + visible)} of ${cards.length}`;
      if (status.textContent !== label) status.textContent = label;
    };
    const moveCarousel = (index) => {
      track.scrollTo({
        left: Math.max(
          0,
          Math.min(index * cardStep(), track.scrollWidth - track.clientWidth),
        ),
        behavior: reducedMotion.matches ? "instant" : "smooth",
      });
    };
    controls.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        moveCarousel(
          Math.round(track.scrollLeft / cardStep()) +
            Number(button.dataset.direction),
        );
      });
    });
    track.addEventListener("keydown", (event) => {
      const current = Math.round(track.scrollLeft / cardStep());
      const destinations = {
        ArrowLeft: current - 1,
        ArrowRight: current + 1,
        Home: 0,
        End: cards.length - 1,
      };
      if (!(event.key in destinations)) return;
      event.preventDefault();
      moveCarousel(destinations[event.key]);
    });
    // Only this small native scroll area is observed; the page scroll is untouched.
    track.addEventListener("scroll", updateCarousel, { passive: true });
    new ResizeObserver(updateCarousel).observe(track);
    controls.hidden = false;
    updateCarousel();
  }

  const form = document.querySelector("#quote-form");
  const success = document.querySelector("#form-success");
  const formError = document.querySelector("#form-error");
  const submit = form.querySelector(".form-submit");
  const attachments = form.querySelector("#attachments");
  const workType = form.elements.work_type;
  const cleaningType = form.elements.cleaning_type;
  const frequencyField = form.querySelector(".cleaning-frequency-field");
  const frequencyOptions = [...frequencyField.querySelectorAll("[data-frequency-options]")];
  const clearFieldError = (field) => {
    field.removeAttribute("aria-invalid");
    form.querySelector(`#${field.id || field.name}-error`).textContent = "";
  };
  const contactMethod = form.elements.contact_method;
  const contactFields = { email: form.elements.email, text: form.elements.phone };
  const syncContactFields = () => {
    if (!contactMethod.value) contactMethod.value = "email";
    Object.entries(contactFields).forEach(([method, field]) => {
      const active = method === contactMethod.value;
      field.disabled = !active;
      field.required = active;
      if (!active) clearFieldError(field);
    });
  };
  contactFields.email.type = "email";
  contactMethod.addEventListener("change", () => {
    clearFieldError(contactMethod);
    syncContactFields();
  });
  for (const field of Object.values(contactFields)) {
    field.addEventListener("input", () => clearFieldError(field));
  }
  const zip = form.elements.zip;
  const zipStatus = form.querySelector("#zip-warning");
  const serviceZips = new Set(zipStatus.dataset.serviceZips.split(" "));
  const syncZipWarning = () => {
    const value = zip.value.trim();
    const outsideArea = /^[0-9]{5}(-[0-9]{4})?$/.test(value) && !serviceZips.has(value.slice(0, 5));
    zipStatus.firstElementChild.hidden = !outsideArea;
  };
  zip.addEventListener("input", syncZipWarning);
  zip.addEventListener("change", syncZipWarning);
  const syncFrequency = ({ reset = false } = {}) => {
    const group = workType.value === "cleaning" ? cleaningType.selectedOptions[0]?.dataset.frequencyGroup : "";
    frequencyField.hidden = !group;
    for (const options of frequencyOptions) {
      const select = options.querySelector("select");
      const active = group === options.dataset.frequencyOptions;
      if (reset || !active) select.value = "";
      options.hidden = !active;
      select.disabled = !active;
      select.required = active;
      if (reset || !active) select.removeAttribute("aria-invalid");
    }
    if (reset || !group) form.querySelector("#cleaning_frequency-error").textContent = "";
  };
  const cleaningDetails = [...form.querySelectorAll("[data-cleaning-detail]")];
  const rentalTimes = form.querySelector("[data-rental-times]");
  const syncCleaningDetails = () => {
    const cleaning = workType.value === "cleaning";
    const rental = cleaning && cleaningType.value === "vacation-rental";
    rentalTimes.hidden = !rental;
    for (const field of cleaningDetails) {
      field.disabled = rentalTimes.contains(field) ? !rental : !cleaning;
      if (!field.disabled) continue;
      if (field.type === "checkbox") field.checked = false;
      else field.value = "";
      clearFieldError(field);
    }
  };
  for (const field of cleaningDetails) {
    field.addEventListener("change", () => clearFieldError(field));
  }
  const drafts = {};
  let activeWork = workType.value;
  const draftFields = [...form.elements].filter((field) =>
    field.name && !["csrf", "website", "work_type", "cleaning_type"].includes(field.name)
      && !field.name.startsWith("cleaning_frequency[") && !field.hasAttribute("data-cleaning-detail"),
  );
  const saveDraft = () => draftFields.map((field) => {
    if (field.type === "file") return [...field.files];
    if (field.type === "checkbox") return field.checked;
    return field.value;
  });
  const restoreDraft = (draft = []) => draftFields.forEach((field, index) => {
    if (field.type === "file") {
      const files = new DataTransfer();
      (draft[index] || []).forEach((file) => files.items.add(file));
      field.files = files.files;
    } else if (field.type === "checkbox") {
      field.checked = draft[index] || false;
    } else {
      field.value = draft[index] ?? "";
    }
  });
  const syncWorkFields = () => {
    form.querySelectorAll("[data-work-fields]").forEach((section) => {
      const active = section.dataset.workFields === workType.value;
      section.hidden = !active;
      section.querySelectorAll("input, select").forEach((field) => {
        field.disabled = !active;
        field.required = active && field.hasAttribute("data-required");
      });
    });
    if (workType.value !== "cleaning") cleaningType.value = "";
    syncFrequency();
    syncCleaningDetails();
    syncZipWarning();
    syncContactFields();
    const handyman = workType.value === "handyman";
    form.elements.message.required = handyman;
    form.elements.message.minLength = handyman ? 10 : 0;
    form.querySelector("#message-optional").hidden = handyman;
    form.querySelector("#message-optional").textContent = workType.value ? "(optional)" : "(optional for cleaning)";
  };
  const changeWorkType = () => {
    if (activeWork !== workType.value) {
      if (activeWork) {
        drafts[activeWork] = saveDraft();
        restoreDraft(drafts[workType.value]);
      }
      activeWork = workType.value;
      clearErrors();
      refreshUploadError();
    }
    syncWorkFields();
  };
  syncWorkFields();
  [...workType].forEach((input) => input.addEventListener("change", changeWorkType));

  const dialog = document.querySelector("#quote-dialog");
  const dialogBody = document.querySelector("#quote-dialog-body");
  const content = document.querySelector("#quote-content");
  const formHome = document.querySelector("#quote-form-home");
  if (typeof dialog.showModal === "function") {
    let opener;
    document.querySelectorAll('a[href="#quote"], a.service-select').forEach((link) => {
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        opener = link;
        if (link.dataset.service || link.dataset.cleaning) {
          if (form.hidden) {
            success.hidden = true;
            form.hidden = false;
          }
          workType.value = link.dataset.cleaning ? "cleaning" : "handyman";
          changeWorkType();
          if (link.dataset.cleaning) {
            if (cleaningType.value !== link.dataset.cleaning) {
              cleaningType.value = link.dataset.cleaning;
              updateCleaningType();
            }
          } else {
            form.elements.service.value = link.dataset.service;
          }
        }
        dialogBody.append(content);
        dialog.showModal();
        dialogBody.scrollTop = 0;
        document.querySelector("#quote-dialog-title").focus();
      });
    });
    document.querySelector("#quote-dialog-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      formHome.append(content);
      opener?.focus({ preventScroll: true });
    });
  }
  const setError = (field, message) => {
    const error = document.getElementById(`${field}-error`);
    if (error) {
      const disclosure = error.closest("details");
      if (disclosure) disclosure.open = true;
      error.textContent = message;
      [...form.elements].filter((input) => !input.disabled && (
        input.name === field || input.name.startsWith(`${field}[`)
      )).forEach((input) => {
        input.setAttribute("aria-invalid", "true");
      });
    } else {
      formError.textContent = message;
      formError.hidden = false;
    }
  };
  const uploadError = () => {
    const files = [...attachments.files];
    if (files.length > Number(attachments.dataset.maxFiles)) {
      return `Choose up to ${attachments.dataset.maxFiles} photos.`;
    }
    if (files.reduce((total, file) => total + file.size, 0) > Number(attachments.dataset.maxBytes)) {
      return `Choose photos that total ${Number(attachments.dataset.maxBytes) / 1_000_000} MB or less.`;
    }
    return "";
  };
  const updateCleaningType = () => {
    if (cleaningType.validity.valid) {
      form.querySelector("#cleaning_type-error").textContent = "";
      cleaningType.removeAttribute("aria-invalid");
    }
    syncFrequency({ reset: true });
    syncCleaningDetails();
  };
  cleaningType.addEventListener("change", updateCleaningType);
  for (const options of frequencyOptions) {
    const select = options.querySelector("select");
    select.addEventListener("change", () => {
      if (select.validity.valid) {
        select.removeAttribute("aria-invalid");
        form.querySelector("#cleaning_frequency-error").textContent = "";
      }
    });
  }
  function refreshUploadError() {
    const message = uploadError();
    clearFieldError(attachments);
    if (message) setError("attachments", message);
  }
  attachments.addEventListener("change", refreshUploadError);
  const clearErrors = () => {
    formError.hidden = true;
    form
      .querySelectorAll("[aria-invalid]")
      .forEach((el) => el.removeAttribute("aria-invalid"));
    form.querySelectorAll(".field-error").forEach((el) => {
      el.textContent = "";
    });
  };
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    clearErrors();
    const invalidUpload = uploadError();
    if (invalidUpload) {
      setError("attachments", invalidUpload);
      attachments.focus();
      return;
    }
    submit.disabled = true;
    submit.querySelector("span").textContent = "Saving your request…";
    form.setAttribute("aria-busy", "true");
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      const data = response.headers.get("content-type")?.includes("application/json")
        ? await response.json()
        : {};
      if (data.csrf) form.elements.csrf.value = data.csrf;
      if (!response.ok) {
        const errors = data.errors || (response.status === 413
          ? { attachments: "The server couldn’t accept that upload. Try fewer or smaller photos. Your details are still here." }
          : { _form: "Something went wrong. Please try again." });
        Object.entries(errors).forEach(([field, message]) => setError(field, message));
        (form.querySelector('[aria-invalid="true"]:not(:disabled)') || formError).focus();
        return;
      }
      if (!data.success) throw new Error("Missing submission confirmation");
      form.hidden = true;
      success.querySelector("#zip-success-warning").hidden = !data.zip_needs_confirmation;
      success.hidden = false;
      success.querySelector(".reference").textContent =
        `Reference: ${data.reference}`;
      success.setAttribute("tabindex", "-1");
      success.focus({ preventScroll: true });
      success.scrollIntoView({
        behavior: reducedMotion.matches ? "instant" : "smooth",
        block: "center",
      });
      delete drafts[activeWork];
      activeWork = "";
      form.reset();
      [...workType].forEach((input) => { input.checked = false; });
      restoreDraft();
      form.elements.csrf.value = data.csrf;
      syncWorkFields();
    } catch {
      setError("_form", "We couldn’t confirm your request. Check your connection and try again. Your details are still here.");
      formError.focus();
    } finally {
      submit.disabled = false;
      submit.querySelector("span").textContent = "Request a quote";
      form.removeAttribute("aria-busy");
    }
  });
  document
    .querySelector("#another-request")
    .addEventListener("click", (event) => {
      event.preventDefault();
      success.hidden = true;
      form.hidden = false;
      clearErrors();
      form.querySelector('[name="work_type"]').focus();
    });
})();

(() => {
  const gallery = document.querySelector("#our-work");
  const viewer = document.querySelector("#work-viewer");
  if (!gallery) return;

  const showThumbnail = (frame) => {
    const deferred = frame.querySelector("[data-work-thumbnail]");
    if (!deferred) return;
    const image = deferred.content.querySelector("img");
    const photoFrame = deferred.parentElement;
    photoFrame.dataset.workPending = "";
    const clearPending = () => delete photoFrame.dataset.workPending;
    image.addEventListener("load", clearPending, { once: true });
    image.addEventListener("error", clearPending, { once: true });
    deferred.replaceWith(deferred.content);
  };
  const deferredThumbnails = gallery.querySelectorAll("[data-work-thumbnail]");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        showThumbnail(entry.target);
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "160px" });
    deferredThumbnails.forEach((thumbnail) => observer.observe(thumbnail.parentElement));
  } else {
    deferredThumbnails.forEach((thumbnail) => showThumbnail(thumbnail.parentElement));
  }
  if (typeof viewer?.showModal !== "function") return;

  const title = viewer.querySelector("h2");
  const body = viewer.querySelector(".work-viewer-body");
  const status = viewer.querySelector(".work-viewer-status");
  const zoom = viewer.querySelector(".work-zoom");
  const zoomTip = viewer.querySelector(".work-zoom-tip");
  const retry = viewer.querySelector(".work-retry");
  const close = viewer.querySelector(".work-viewer-header button");
  const fullSize = viewer.querySelector(".work-viewer-actions a");
  let opener;
  let photo;

  const setZoom = (active) => {
    zoom.setAttribute("aria-pressed", String(active));
    photo.classList.toggle("is-zoomed", active);
    zoomTip.hidden = !active;
    if (active) {
      body.tabIndex = 0;
      body.setAttribute("role", "region");
      body.setAttribute("aria-label", "Scrollable photo");
    } else {
      body.removeAttribute("tabindex");
      body.removeAttribute("role");
      body.removeAttribute("aria-label");
      body.scrollTop = 0;
      body.scrollLeft = 0;
    }
  };

  const loadPhoto = () => {
    const thumbnail = opener.querySelector("img");
    const previewSource = thumbnail.currentSrc || thumbnail.src;
    const image = new Image();
    image.className = "work-viewer-image";
    if (opener.querySelector(".work-photo-frame--comparison")) {
      image.classList.add("work-viewer-image--comparison");
    }
    image.alt = thumbnail.alt;
    image.hidden = true;
    photo?.remove();
    photo = image;
    image.addEventListener("load", () => {
      if (!viewer.open || photo !== image) return;
      image.hidden = false;
      status.textContent = image.src === fullSize.href ? "" : "Showing a smaller photo. The full-size image could not load.";
      zoom.disabled = false;
    });
    image.addEventListener("error", () => {
      if (!viewer.open || photo !== image) return;
      if (previewSource && image.src !== previewSource) {
        image.src = previewSource;
        return;
      }
      status.textContent = "The photo could not load. Try again or open the full-size photo.";
      retry.hidden = false;
    });
    retry.hidden = true;
    zoom.disabled = true;
    setZoom(false);
    status.textContent = "Loading photo…";
    status.before(image);
    image.src = fullSize.href;
  };

  gallery.addEventListener("click", (event) => {
    const link = event.target.closest(".work-photo");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;

    opener = link;
    showThumbnail(link);
    title.textContent = link.querySelector("[data-work-caption]").textContent;
    fullSize.href = link.href;
    loadPhoto();
    viewer.showModal();
    event.preventDefault();
  });
  retry.addEventListener("click", () => {
    close.focus();
    loadPhoto();
  });
  zoom.addEventListener("click", () => {
    const active = zoom.getAttribute("aria-pressed") !== "true";
    setZoom(active);
    if (active) body.focus({ preventScroll: true });
  });
  close.addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      viewer.close();
    }
  });
  viewer.addEventListener("close", () => {
    if (viewer.open) return;
    photo?.remove();
    photo?.removeAttribute("src");
    photo = undefined;
    opener?.focus({ preventScroll: true });
  });
})();
