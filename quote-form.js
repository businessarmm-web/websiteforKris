(function () {
  const QUOTE_ENDPOINT = "https://script.google.com/macros/s/AKfycbz-XMKiezU6W4RE00NUl0o2kSkRuibol554GDLyDpFt/exec";

  function createModal() {
    const wrapper = document.createElement("div");
    wrapper.className = "modal-backdrop";
    wrapper.dataset.quoteModal = "";
    wrapper.setAttribute("aria-hidden", "true");
    wrapper.innerHTML = `
      <div class="quote-modal" role="dialog" aria-modal="true" aria-labelledby="quote-title">
        <button class="modal-close" type="button" aria-label="Close quote form" data-close-quote>&times;</button>
        <div class="progress-track"><div class="progress-bar">25%</div></div>
        <form data-quote-form>
          <div class="quote-step is-active">
            <p class="eyebrow">Step 1</p>
            <h2 id="quote-title">What training goal do you want to start with?</h2>
            <div class="choice-grid">
              <button type="button" class="choice-btn" data-field="serviceNeed" data-value="Weight Loss">Weight Loss</button>
              <button type="button" class="choice-btn" data-field="serviceNeed" data-value="Boxing">Boxing</button>
              <button type="button" class="choice-btn" data-field="serviceNeed" data-value="Fitness">Fitness</button>
              <button type="button" class="choice-btn" data-field="serviceNeed" data-value="Recovery">Recovery</button>
              <button type="button" class="choice-btn" data-field="serviceNeed" data-value="Soccer">Soccer</button>
            </div>
          </div>
          <div class="quote-step">
            <p class="eyebrow">Step 2</p>
            <h2>What is your current training level?</h2>
            <div class="choice-grid">
              <button type="button" class="choice-btn" data-field="propertyType" data-value="Beginner">Beginner</button>
              <button type="button" class="choice-btn" data-field="propertyType" data-value="Intermediate">Intermediate</button>
              <button type="button" class="choice-btn" data-field="propertyType" data-value="Advanced">Advanced</button>
              <button type="button" class="choice-btn" data-field="propertyType" data-value="Not Sure">Not Sure</button>
            </div>
          </div>
          <div class="quote-step">
            <p class="eyebrow">Step 3</p>
            <h2>When do you prefer to be contacted?</h2>
            <div class="choice-grid">
              <button type="button" class="choice-btn" data-field="contactTime" data-value="ASAP">ASAP</button>
              <button type="button" class="choice-btn" data-field="contactTime" data-value="Morning">Morning</button>
              <button type="button" class="choice-btn" data-field="contactTime" data-value="Afternoon">Afternoon</button>
              <button type="button" class="choice-btn" data-field="contactTime" data-value="Evening">Evening</button>
            </div>
          </div>
          <div class="quote-step">
            <p class="eyebrow">Step 4</p>
            <h2>How can Kris reach you?</h2>
            <div class="form-grid">
              <div class="field"><label for="quote-name">Name</label><input id="quote-name" name="name" autocomplete="name" required></div>
              <div class="field"><label for="quote-phone">Phone</label><input id="quote-phone" name="phone" inputmode="tel" autocomplete="tel" placeholder="(XXX) XXX-XXXX" maxlength="14" required><small class="field-warning" data-phone-warning></small></div>
              <div class="field"><label for="quote-email">Email optional</label><input id="quote-email" name="email" type="email" autocomplete="email"></div>
              <div class="field"><label for="quote-city">City / Zip</label><input id="quote-city" name="cityZip" autocomplete="postal-code" required></div>
              <div class="field full"><label for="quote-message">Training goals</label><textarea id="quote-message" name="message" required></textarea></div>
              <div class="honeypot"><label for="quote-company">Company</label><input id="quote-company" name="company" tabindex="-1" autocomplete="off"></div>
            </div>
          </div>
          <p class="form-error" aria-live="polite"></p>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" data-prev-step hidden>Back</button>
            <button type="submit" class="btn btn-primary" data-submit-quote hidden>Send Join Request</button>
          </div>
        </form>
        <div class="success-message">
          <h2>Join request ready</h2>
          <p>Send your details and Kris will follow up about the best FitStrike Fitness training option for your goals.</p>
          <button type="button" class="btn btn-primary" data-close-quote>Close</button>
        </div>
      </div>`;
    document.body.appendChild(wrapper);
    return wrapper;
  }

  const modal = document.querySelector("[data-quote-modal]") || createModal();

  const openers = document.querySelectorAll("[data-open-quote]");
  const closeButtons = modal.querySelectorAll("[data-close-quote]");
  const steps = Array.from(modal.querySelectorAll(".quote-step"));
  const progress = modal.querySelector(".progress-bar");
  const backButton = modal.querySelector("[data-prev-step]");
  const submitButton = modal.querySelector("[data-submit-quote]");
  const error = modal.querySelector(".form-error");
  const success = modal.querySelector(".success-message");
  const form = modal.querySelector("form");
  const phoneInput = form ? form.elements.phone : null;
  const phoneWarning = modal.querySelector("[data-phone-warning]");
  let currentStep = 0;
  const state = {
    serviceNeed: "",
    propertyType: "",
    contactTime: ""
  };

  function showError(message) {
    if (error) error.textContent = message || "";
  }

  function setStep(index) {
    currentStep = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach((step, stepIndex) => {
      step.classList.toggle("is-active", stepIndex === currentStep);
    });
    if (progress) {
      const percent = Math.round(((currentStep + 1) / steps.length) * 100);
      progress.style.width = percent + "%";
      progress.textContent = percent + "%";
    }
    if (backButton) backButton.hidden = currentStep === 0;
    if (submitButton) submitButton.hidden = currentStep !== steps.length - 1;
    showError("");
  }

  function openModal() {
    document.body.classList.add("modal-open");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    state.serviceNeed = "";
    state.propertyType = "";
    state.contactTime = "";
    modal.querySelectorAll(".choice-btn").forEach((item) => item.classList.remove("is-selected"));
    if (form) form.reset();
    if (form) form.hidden = false;
    if (success) success.classList.remove("is-visible");
    setStep(0);
    const firstChoice = modal.querySelector(".quote-step.is-active button");
    if (firstChoice) firstChoice.focus();
  }

  function closeModal() {
    document.body.classList.remove("modal-open");
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    showError("");
  }

  function getPhoneDigits(value) {
    let digits = String(value || "").replace(/\D/g, "");
    if (digits.length === 11 && digits.startsWith("1")) {
      digits = digits.slice(1);
    }
    return digits;
  }

  function formatPhone(digits) {
    const trimmed = digits.slice(0, 10);
    if (trimmed.length <= 3) return trimmed;
    if (trimmed.length <= 6) return `(${trimmed.slice(0, 3)}) ${trimmed.slice(3)}`;
    return `(${trimmed.slice(0, 3)}) ${trimmed.slice(3, 6)}-${trimmed.slice(6)}`;
  }

  function setPhoneWarning(message) {
    if (phoneWarning) phoneWarning.textContent = message || "";
    if (phoneInput) phoneInput.classList.toggle("is-invalid", Boolean(message));
  }

  function validatePhone(showWarning) {
    if (!phoneInput) return { valid: false, digits: "", message: "Add your phone number." };
    const rawDigits = phoneInput.value.replace(/\D/g, "");
    const normalized = getPhoneDigits(phoneInput.value);
    let message = "";

    if (!rawDigits) {
      message = "Add your phone number.";
    } else if (rawDigits.length > 10 && !(rawDigits.length === 11 && rawDigits.startsWith("1"))) {
      message = "Use a valid 10-digit phone number.";
    } else if (normalized.length < 10) {
      message = "Phone number must include 10 digits.";
    } else if (normalized.length > 10) {
      message = "Use a valid 10-digit phone number.";
    }

    if (showWarning) setPhoneWarning(message);
    return { valid: !message, digits: normalized, message };
  }

  function validateStep() {
    if (currentStep === 0 && !state.serviceNeed) return "Choose the training goal you want to start with.";
    if (currentStep === 1 && !state.propertyType) return "Choose your current training level.";
    if (currentStep === 2 && !state.contactTime) return "Choose when you prefer to be contacted.";
    if (currentStep === 3 && form) {
      const name = form.elements.name.value.trim();
      const phone = validatePhone(true);
      const cityZip = form.elements.cityZip.value.trim();
      const message = form.elements.message.value.trim();
      if (!name || !cityZip || message.length < 10) {
        return "Add your name, phone, city or zip, and training goals of at least 10 characters.";
      }
      if (!phone.valid) return phone.message;
    }
    return "";
  }

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });

  openers.forEach((opener) => opener.addEventListener("click", openModal));
  closeButtons.forEach((button) => button.addEventListener("click", closeModal));

  modal.querySelectorAll(".choice-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const field = button.dataset.field;
      state[field] = button.dataset.value;
      modal.querySelectorAll(`[data-field="${field}"]`).forEach((item) => {
        item.classList.toggle("is-selected", item === button);
      });
      showError("");
      if (currentStep < steps.length - 1) {
        window.setTimeout(() => setStep(currentStep + 1), 180);
      }
    });
  });

  if (backButton) {
    backButton.addEventListener("click", () => setStep(currentStep - 1));
  }

  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      const rawDigits = phoneInput.value.replace(/\D/g, "");
      const normalized = getPhoneDigits(phoneInput.value);
      phoneInput.value = formatPhone(normalized);
      if (rawDigits.length > 10 && !(rawDigits.length === 11 && rawDigits.startsWith("1"))) {
        setPhoneWarning("Use a valid 10-digit phone number.");
      } else if (phoneWarning && phoneWarning.textContent) {
        validatePhone(true);
      }
    });

    phoneInput.addEventListener("blur", () => validatePhone(Boolean(phoneInput.value.trim())));
  }

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const message = validateStep();
      if (message) {
        showError(message);
        return;
      }

      if (form.elements.company && form.elements.company.value) {
        showError("Something went wrong. Please message Kris directly.");
        return;
      }

      const payload = {
        serviceNeed: state.serviceNeed,
        propertyType: state.propertyType,
        preferredContactTime: state.contactTime,
        name: form.elements.name.value.trim(),
        phone: validatePhone(false).digits,
        email: form.elements.email.value.trim(),
        cityZip: form.elements.cityZip.value.trim(),
        message: form.elements.message.value.trim(),
        company: form.elements.company.value,
        sourcePage: window.location.href,
        userAgent: navigator.userAgent
      };

      submitButton.disabled = true;
      submitButton.textContent = "Sending...";

      try {
        await fetch(QUOTE_ENDPOINT, {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "text/plain;charset=utf-8"
          },
          body: JSON.stringify(payload)
        });

        form.hidden = true;
        if (success) {
          success.classList.add("is-visible");
          const successTitle = success.querySelector("h2");
          const successText = success.querySelector("p");
          if (successTitle) successTitle.textContent = "Join request sent";
          if (successText) successText.textContent = "Thanks. Kris will review your goals and follow up as soon as possible.";
        }
      } catch (error) {
        showError("Could not send the request. Please message Kris directly.");
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Send Join Request";
      }
    });
  }

  setStep(0);
})();
