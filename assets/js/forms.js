// Contact / inscription / login forms (ports of ContactForm.tsx + AuthForms.tsx).
//
// There is no backend in the static site: submissions compose a pre-filled
// mailto: to support@yellowdjibouti.com (the React fallback behavior), unless
// an endpoint is configured below — set ENDPOINTS.contact / .inscription to a
// Formspree/Web3Forms-style URL to POST the same JSON payloads instead.
(function () {
  var ENDPOINTS = { contact: "", inscription: "" };
  var MAIL_TO = "support@yellowdjibouti.com";

  function showSuccess(form, html) {
    var alert = document.createElement("div");
    alert.className = "alert-success";
    alert.setAttribute("role", "status");
    alert.innerHTML = html;
    form.replaceWith(alert);
  }
  function setSubmitting(form, submitting) {
    var btn = form.querySelector("button[type=submit]");
    if (!btn) return;
    btn.disabled = submitting;
    var label = btn.querySelector(".submit-label");
    if (label) label.textContent = submitting ? "Envoi…" : label.dataset.idle;
  }
  function mailto(subject, lines) {
    window.location.href =
      "mailto:" + MAIL_TO +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(lines.join("\n"));
  }
  async function postJson(url, payload) {
    var response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("endpoint answered " + response.status);
  }

  function initContact() {
    var form = document.getElementById("contact-form");
    if (!form) return;
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      var fd = new FormData(form);
      var payload = {
        name: String(fd.get("name") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        subject: String(fd.get("subject") || "").trim(),
        message: String(fd.get("message") || "").trim(),
      };
      setSubmitting(form, true);
      try {
        if (ENDPOINTS.contact) {
          await postJson(ENDPOINTS.contact, payload);
          showSuccess(form, "Merci ! Votre message a bien été envoyé à l'équipe Yellow Djibouti.");
          return;
        }
        throw new Error("no endpoint configured");
      } catch (err) {
        var subject = payload.subject || "Message depuis Yellow Djibouti";
        mailto(subject, [
          "Nom : " + payload.name,
          "Email : " + payload.email,
          "",
          payload.message,
        ]);
        showSuccess(
          form,
          "Merci ! Votre messagerie va s'ouvrir avec votre message pré-rempli adressé à support@yellowdjibouti.com — il ne reste qu'à l'envoyer."
        );
      } finally {
        setSubmitting(form, false);
      }
    });
  }

  function initInscription() {
    var form = document.getElementById("inscription-form");
    if (!form) return;
    var plan = {
      id: Number(form.dataset.planId),
      name: form.dataset.planName,
      price: form.dataset.planPrice,
      period: form.dataset.planPeriod,
    };
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      var fd = new FormData(form);
      var categoryId = Number(fd.get("category_id"));
      var payload = {
        planId: plan.id,
        planName: plan.name,
        businessName: String(fd.get("business_name") || "").trim(),
        categoryId: Number.isInteger(categoryId) && categoryId > 0 ? categoryId : null,
        phone: String(fd.get("phone") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        website: String(fd.get("website") || "").trim(),
        address: String(fd.get("address") || "").trim(),
        description: String(fd.get("description") || "").trim(),
      };
      setSubmitting(form, true);
      try {
        if (ENDPOINTS.inscription) {
          await postJson(ENDPOINTS.inscription, payload);
          showSuccess(
            form,
            "Merci ! Votre demande d'inscription au forfait « " + plan.name +
              " » a bien été transmise à l'équipe Yellow Djibouti, qui la validera (paiement : Cash, WAFI ou Dmoney)."
          );
          return;
        }
        throw new Error("no endpoint configured");
      } catch (err) {
        var lines = [
          "Forfait : " + plan.name + " — " + plan.price + " " + plan.period,
          "Entreprise : " + payload.businessName,
          "Catégorie : " + (payload.categoryId ?? ""),
          "Téléphone (WhatsApp) : " + payload.phone,
          "Email : " + payload.email,
          "Site web : " + payload.website,
          "Adresse : " + payload.address,
          "",
          "Description : " + payload.description,
        ];
        mailto("Inscription " + plan.name + " — " + payload.businessName, lines);
        showSuccess(
          form,
          "Merci ! Votre messagerie va s'ouvrir avec votre demande d'inscription au forfait « " + plan.name +
            " » pré-remplie — il ne reste qu'à l'envoyer pour finaliser (paiement : Cash, WAFI ou Dmoney)."
        );
      } finally {
        setSubmitting(form, false);
      }
    });
  }

  function initLogin() {
    var form = document.getElementById("login-form");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      // Authentication is handled by the live yellowdjibouti.com backend.
      window.location.href = "https://yellowdjibouti.com/loginpage/";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initContact();
    initInscription();
    initLogin();
  });
})();
