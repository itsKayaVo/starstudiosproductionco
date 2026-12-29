

(function () {
  "use strict";

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  if (toggle && nav) {
    (function () {
      function setOpen(open) {
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.textContent = open ? "Close" : "Menu";
        nav.classList.toggle("is-open", open);
      }

      toggle.addEventListener("click", function () {
        var isOpen = toggle.getAttribute("aria-expanded") === "true";
        setOpen(!isOpen);
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
          setOpen(false);
          toggle.focus();
        }
      });

      window.addEventListener("resize", function () {
        if (window.innerWidth > 760 && toggle.getAttribute("aria-expanded") === "true") {
          setOpen(false);
        }
      });
    })();
  }

  var CONTACT_FORM_URL = "https://script.google.com/macros/s/AKfycbyvpX4XEHE_XJsaD4VIBAOnbpeE6ZGtuV9lO0EzZ4GizB_f7QT5WoUWFD9XbOxE4l1d/exec";

  var form = document.getElementById("contact-form");
  if (form) {
    var studioEmail = "contact@starstudiosproductionco.com";
    var status = document.getElementById("form-status");
    var subjectField = form.querySelector("#subject");
    var submitButton = form.querySelector('button[type="submit"]');
    var submitLabel = submitButton ? submitButton.textContent : "";

    function setStatus(text, isError) {
      if (!status) {
        return;
      }
      status.textContent = text;
      status.classList.toggle("is-error", !!isError);
    }

    function setBusy(busy) {
      if (!submitButton) {
        return;
      }
      submitButton.disabled = busy;
      submitButton.textContent = busy ? "Sending..." : submitLabel;
    }

    var params = new URLSearchParams(window.location.search);
    var presetSubject = params.get("subject");
    if (presetSubject && subjectField) {
      subjectField.value = presetSubject;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) {
        return;
      }

      var data = new FormData(form);
      var firstName = String(data.get("first-name") || "").trim();
      var lastName = String(data.get("last-name") || "").trim();
      var fullName = (firstName + " " + lastName).trim();
      var email = String(data.get("email") || "").trim();
      var subject = String(data.get("subject") || "").trim() || "Website message";
      var message = String(data.get("message") || "").trim();

      setBusy(true);
      setStatus("Sending your message...", false);

      fetch(CONTACT_FORM_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name: fullName,
          email: email,
          subject: subject,
          message: message,
          source: window.location.pathname,
          botcheck: data.get("botcheck") ? true : ""
        })
      })
        .then(function (response) {
          return response.json().then(function (result) {
            return { ok: response.ok, success: !!(result && result.ok), error: result && result.error };
          });
        })
        .then(function (outcome) {
          if (outcome.ok && outcome.success) {
            form.reset();
            setStatus("Thanks! Your message was sent. We will reply to " + email + ".", false);
          } else if (outcome.error) {
            setStatus(outcome.error + " If this keeps happening, email us at " + studioEmail + ".", true);
          } else {
            setStatus("Sorry, your message could not be sent. Please try again, or email us at " + studioEmail + ".", true);
          }
        })
        .catch(function () {
          setStatus("Sorry, your message could not be sent. Check your internet connection, or email us at " + studioEmail + ".", true);
        })
        .then(function () {
          setBusy(false);
        });
    });
  }

  var backLink = document.querySelector('.back-link');
  if (backLink) {
    var params = new URLSearchParams(window.location.search);
    var fromHome = params.get('from') === 'home';
    if (!fromHome && document.referrer) {
      try {
        var ref = new URL(document.referrer);
        var path = ref.pathname.toLowerCase();
        if (path.endsWith('index.html') || path === '/' || path === '') {
          fromHome = true;
        }
      } catch (e) {}
    }
    if (fromHome) {
      backLink.href = '../';
      backLink.innerHTML = '&larr; Back to home';
    }
  }

  if (new Date().getMonth() === 11) {
    var snowCanvas = document.createElement('canvas');
    snowCanvas.id = 'snow-canvas';
    document.body.appendChild(snowCanvas);
    var sctx = snowCanvas.getContext('2d');
    var flakes = [];
    var flakeCount = 110;
    function resizeSnow() {
      snowCanvas.width = window.innerWidth;
      snowCanvas.height = window.innerHeight;
    }
    resizeSnow();
    window.addEventListener('resize', resizeSnow);
    for (var fi = 0; fi < flakeCount; fi++) {
      flakes.push({
        x: Math.random() * snowCanvas.width,
        y: Math.random() * snowCanvas.height,
        r: Math.random() * 2.2 + 0.6,
        speed: Math.random() * 0.9 + 0.4,
        drift: Math.random() * 0.7 - 0.35,
        opacity: 1
      });
    }
    function drawSnow() {
      sctx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        sctx.beginPath();
        sctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        sctx.fillStyle = 'rgba(255,255,255,' + f.opacity + ')';
        sctx.fill();
        f.y += f.speed;
        f.x += f.drift;
        if (f.y > snowCanvas.height + 5) {
          f.y = -5;
          f.x = Math.random() * snowCanvas.width;
        }
        if (f.x > snowCanvas.width) f.x = 0;
        if (f.x < 0) f.x = snowCanvas.width;
      }
      requestAnimationFrame(drawSnow);
    }
    drawSnow();
  }
})();
