/* SMART TECH — Standalone Interactive Controls (GitHub Pages & Local Ready) */
(function () {
  var root = document.documentElement;
  var THEME_KEY = 'smarttech_html_theme';

  // 1. Light / Dark Mode + Single Logo Image Swap
  function applyTheme(mode) {
    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    var toggleLabel = document.getElementById('theme-toggle-text');
    if (toggleLabel) {
      toggleLabel.textContent = mode === 'dark' ? 'Light' : 'Dark';
    }
    var logoSrc =
      mode === 'dark'
        ? './assets/images/smart-tech-logo-dark.png'
        : './assets/images/smart-tech-logo-transparent.png';
    document.querySelectorAll('[data-brand-logo="true"]').forEach(function (img) {
      img.setAttribute('src', logoSrc);
    });
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch (e) {}
  }

  var savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch (e) {}
  applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

  var themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  // 2. Sticky Navbar Scroll Shadow & Single Responsive Nav Menu Toggle
  var navbar = document.getElementById('main-navbar');
  window.addEventListener('scroll', function () {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });

  var menuBtn = document.getElementById('mobile-menu-btn');
  var mainNav = document.getElementById('main-nav');
  if (menuBtn && mainNav) {
    menuBtn.addEventListener('click', function () {
      var isOpen = mainNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  // 3. Homepage 3D Perspective Tilt
  var heroSection = document.querySelector('.hero-section');
  var tiltTarget = document.getElementById('hero-3d-tilt');
  if (heroSection && tiltTarget) {
    heroSection.addEventListener('mousemove', function (e) {
      var rect = heroSection.getBoundingClientRect();
      var nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      var ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      tiltTarget.style.transform =
        'perspective(1200px) rotateX(' + (-ny * 4).toFixed(2) + 'deg) rotateY(' + (nx * 5).toFixed(2) + 'deg)';
    });
    heroSection.addEventListener('mouseleave', function () {
      tiltTarget.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
    });
  }

  // 4. Homepage Search Bar Redirect to relative ./tools.html?q=...
  var heroSearchForm = document.getElementById('hero-search-form');
  var heroSearchInput = document.getElementById('hero-search-input');
  if (heroSearchForm && heroSearchInput) {
    heroSearchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = heroSearchInput.value.trim();
      window.location.href = q ? './tools.html?q=' + encodeURIComponent(q) : './tools.html';
    });
  }

  // 5. FAQ Accordion
  document.querySelectorAll('.faq-trigger').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      if (!item) return;
      var wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(function (el) {
        el.classList.remove('open');
      });
      if (!wasOpen) item.classList.add('open');
    });
  });

  // 6. Tools Directory Filtering + Working In-Browser Tool Workspace (tools.html)
  var toolsSearchInput = document.getElementById('tools-search-input');
  var filterBtns = document.querySelectorAll('.filter-pill');
  var toolCards = document.querySelectorAll('.tool-card-item');
  var toolsCountText = document.getElementById('tools-count-display');

  if (toolCards.length > 0) {
    var activeCategory = 'all';
    var urlParams = new URLSearchParams(window.location.search);
    var initQ = urlParams.get('q') || '';
    var initCat = urlParams.get('cat') || 'all';
    if (toolsSearchInput && initQ) toolsSearchInput.value = initQ;
    if (initCat) activeCategory = initCat;

    function filterTools() {
      var q = toolsSearchInput ? toolsSearchInput.value.trim().toLowerCase() : '';
      var visible = 0;
      toolCards.forEach(function (card) {
        var cat = (card.getAttribute('data-category') || '').toLowerCase();
        var text = card.textContent.toLowerCase();
        var matchCat = activeCategory === 'all' || cat.indexOf(activeCategory) !== -1;
        var matchSearch = !q || text.indexOf(q) !== -1;
        var show = matchCat && matchSearch;
        card.style.display = show ? 'flex' : 'none';
        if (show) visible++;
      });
      if (toolsCountText) {
        toolsCountText.textContent = 'Showing ' + visible + ' tools';
      }
      filterBtns.forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-cat') === activeCategory);
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCategory = btn.getAttribute('data-cat') || 'all';
        filterTools();
      });
    });

    if (toolsSearchInput) {
      toolsSearchInput.addEventListener('input', filterTools);
    }
    filterTools();

    // Interactive Tool Runner Modal
    var modalBackdrop = document.getElementById('tool-modal-backdrop');
    var modalTitle = document.getElementById('tool-modal-title');
    var modalDesc = document.getElementById('tool-modal-desc');
    var modalBody = document.getElementById('tool-modal-body');
    var modalClose = document.getElementById('tool-modal-close');

    function closeToolModal() {
      if (modalBackdrop) modalBackdrop.classList.remove('open');
    }

    if (modalClose) modalClose.addEventListener('click', closeToolModal);
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', function (e) {
        if (e.target === modalBackdrop) closeToolModal();
      });
    }

    function openToolWorkspace(slug, name, desc) {
      if (!modalBackdrop || !modalTitle || !modalBody) return;
      modalTitle.textContent = name;
      if (modalDesc) modalDesc.textContent = desc;

      if (slug.indexOf('profit-margin') !== -1 || slug.indexOf('discount') !== -1 || slug.indexOf('percentage') !== -1 || slug.indexOf('sales-tax') !== -1) {
        modalBody.innerHTML =
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;">' +
          '<div><label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">Value / Cost ($)</label>' +
          '<input id="calc-a" type="number" class="form-input" value="40" /></div>' +
          '<div><label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">Target / Revenue ($)</label>' +
          '<input id="calc-b" type="number" class="form-input" value="100" /></div></div>' +
          '<div id="calc-out" class="tool-output-box"></div>';
        var a = document.getElementById('calc-a');
        var b = document.getElementById('calc-b');
        var out = document.getElementById('calc-out');
        function calc() {
          var va = parseFloat(a.value) || 0;
          var vb = parseFloat(b.value) || 0;
          if (slug.indexOf('percentage') !== -1 && va === 0) {
            out.textContent = 'Percentage change cannot be calculated when the starting value is zero.';
            return;
          }
          var diff = vb - va;
          var margin = vb !== 0 ? ((diff / vb) * 100).toFixed(2) : '0.00';
          var pct = va !== 0 ? ((diff / Math.abs(va)) * 100).toFixed(2) : '0.00';
          out.textContent = 'Difference / Profit: $' + diff.toFixed(2) + '\nMargin: ' + margin + '%\nChange / Markup: ' + pct + '%';
        }
        a.addEventListener('input', calc);
        b.addEventListener('input', calc);
        calc();
      } else {
        modalBody.innerHTML =
          '<label style="font-size:12px;font-weight:700;display:block;margin-bottom:6px;">Input Text / Slug / Content</label>' +
          '<textarea id="tool-text-in" rows="4" class="form-textarea" placeholder="Type or paste content here..."></textarea>' +
          '<div style="display:flex;gap:8px;margin:12px 0;">' +
          '<button type="button" id="tool-run-copy" class="btn btn-navy">Copy Output</button>' +
          '<button type="button" id="tool-run-reset" class="btn btn-outline">Reset</button></div>' +
          '<div id="tool-text-out" class="tool-output-box">Ready. Type above for live output.</div>';
        var inp = document.getElementById('tool-text-in');
        var outBox = document.getElementById('tool-text-out');
        function updateTextTool() {
          var val = inp.value;
          if (slug.indexOf('base64') !== -1) {
            try { outBox.textContent = 'Base64 Encoded:\n' + btoa(unescape(encodeURIComponent(val))); } catch (err) { outBox.textContent = 'Unable to encode input.'; }
          } else if (slug.indexOf('slug') !== -1) {
            outBox.textContent = val.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-') || 'clean-url-slug';
          } else if (slug.indexOf('json') !== -1) {
            if (!val.trim()) { outBox.textContent = 'Paste JSON to format.'; return; }
            try { outBox.textContent = JSON.stringify(JSON.parse(val), null, 2); } catch (err) { outBox.textContent = 'Invalid JSON: ' + err.message; }
          } else {
            var chars = Array.from(val).length;
            var noSpaces = Array.from(val.replace(/\s+/g, '')).length;
            var words = val.trim() ? val.trim().split(/\s+/).length : 0;
            outBox.textContent = 'Words: ' + words + ' | Characters: ' + chars + ' | Without spaces: ' + noSpaces;
          }
        }
        inp.addEventListener('input', updateTextTool);
        document.getElementById('tool-run-reset').addEventListener('click', function () { inp.value = ''; updateTextTool(); });
        document.getElementById('tool-run-copy').addEventListener('click', function () {
          if (navigator.clipboard) navigator.clipboard.writeText(outBox.textContent);
        });
      }
      modalBackdrop.classList.add('open');
    }

    toolCards.forEach(function (card) {
      card.style.cursor = 'pointer';
      card.addEventListener('click', function () {
        openToolWorkspace(
          card.getAttribute('data-slug') || '',
          card.getAttribute('data-name') || 'Tool',
          card.getAttribute('data-desc') || ''
        );
      });
    });
  }

  // 7. Contact Form Handler (contact.html)
  var contactForm = document.getElementById('contact-form');
  var contactSuccess = document.getElementById('contact-success');
  if (contactForm && contactSuccess) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      contactSuccess.style.display = 'block';
      contactForm.reset();
    });
  }
})();
