(() => {
  function initSmartFit() {
    const app = document.getElementById('smartfit-stand');

    if (!app || app.dataset.initialized) return;

    app.dataset.initialized = 'true';

    const home = app.querySelector('.sf-home');
    const quiz = app.querySelector('.sf-quiz');
    const result = app.querySelector('.sf-result');
    const cart = app.querySelector('.sf-cart');

    let answers = [];

    const questions = [
      {
        title: "SmartFit'i en çok ne için kullanacaksın?",
        options: [
          'Günlük yürüyüş ve yaşam',
          'Spor ve hareketli günler',
          'Gün boyu ayakta çalışma',
          'Daha belirgin destek ihtiyacı'
        ]
      },
      {
        title: 'Tabanlığından en çok ne beklersin?',
        options: [
          'Yumuşaklık ve konfor',
          'Yastıklama ve destek dengesi',
          'Daha güçlü kavis desteği'
        ]
      }
    ];

    function showScreen(screen) {
      [home, quiz, result, cart].forEach(el => {
        el.hidden = el !== screen;
      });

      window.scrollTo({
        top: 0,
        behavior: 'instant'
      });
    }

    function startTest() {
      answers = [];
      renderQuestion(0);
    }

    function renderQuestion(index) {
      const question = questions[index];

      showScreen(quiz);

      quiz.innerHTML = `
        <div class="sf-quiz-wrapper">

          <div class="sf-quiz-top">

            <button type="button" class="sf-back">
              ← Geri
            </button>

            <span>Soru ${index + 1} / 2</span>

          </div>

          <div class="sf-progress">
            <div style="width:${(index + 1) * 50}%"></div>
          </div>

          <div class="sf-quiz-heading">
            <h1>Sana uygun SmartFit'i bulalım.</h1>
            <p>2 kısa soruyla başlayalım.</p>
          </div>

          <h2 tabindex="-1">${question.title}</h2>

          <div class="sf-options">
            ${question.options.map((option, i) => `
              <button
                type="button"
                class="sf-option"
                data-answer="${i}">
                <span class="sf-radio"></span>
                <span>${option}</span>
              </button>
            `).join('')}
          </div>

          <p class="sf-disclaimer">
            Bu öneri tıbbi bir değerlendirme değildir.
          </p>

        </div>
      `;

      quiz.querySelector('h2').focus({ preventScroll: true });

      quiz.querySelector('.sf-back').onclick = () => {
        if (index === 0) {
          if (!referral?.back()) showScreen(home);
        } else {
          renderQuestion(index - 1);
        }
      };

      quiz.querySelectorAll('.sf-option').forEach(button => {
        button.onclick = () => {
          answers[index] = Number(button.dataset.answer);

          button.classList.add('selected');

          quiz.querySelectorAll('button').forEach(el => {
            el.disabled = true;
          });

          setTimeout(() => {
            if (!quiz.contains(button) || quiz.hidden) return;
            if (index === 0) {
              renderQuestion(1);
            } else {
              showResult();
            }
          }, 250);
        };
      });
    }

    function getRecommendation() {
      const matrix = [
        ['konfor', 'konfor', 'destek'],
        ['energy', 'energy', 'destek'],
        ['konfor', 'energy', 'destek'],
        ['destek', 'destek', 'destek']
      ];

      return matrix[answers[0]][answers[1]];
    }

    function showResult() {
      const model = getRecommendation();

      const products = {
        konfor: {
          name: 'SmartFit Konfor',
          description: 'Gün boyu yumuşaklık ve konfor.',
          features: [
            'Yumuşak yastıklama',
            'Esnek kavis desteği',
            'Günlük kullanım için'
          ]
        },
        energy: {
          name: 'SmartFit Energy',
          description: 'Tempona eşlik eden denge.',
          features: [
            'Dinamik yastıklama',
            'Dengeli kavis desteği',
            'Spor ve hareketli günler için'
          ]
        },
        destek: {
          name: 'SmartFit Destek',
          description: 'Her adımda güçlü destek.',
          features: [
            'Güçlü kavis desteği',
            'Dengeli basış hissi',
            'Belirgin destek arayanlar için'
          ]
        }
      };

      const product = products[model];

      const image = app.querySelector(
        `.sf-${model} .sf-card-image img`
      );

      showScreen(result);

      result.innerHTML = `
        <div class="sf-result-wrapper">

          <h1>Sana uygun SmartFit'i bulduk!</h1>

          <div class="sf-result-image"></div>

          <h2>${product.name}</h2>

          <p>${product.description}</p>

          <ul>
            ${product.features.map(feature =>
              `<li>✓ ${feature}</li>`
            ).join('')}
          </ul>

          <button type="button" class="sf-button sf-restart">
            Testi Tekrarla
          </button>

          <button type="button" class="sf-back-home">
            Diğer Modelleri Gör
          </button>

        </div>
      `;

      if (image) {
        result.querySelector('.sf-result-image')
          .appendChild(image.cloneNode(true));
      }

      result.dataset.model = model;

      // SMARTFIT SIZE SELECTOR

const productData = JSON.parse(
  document.getElementById('smartfit-products').textContent
);

const currentProduct = productData[model];

const sizeSection = document.createElement('div');

sizeSection.className = 'sf-size-section';

sizeSection.innerHTML = `
  <h3>Ayakkabı numaran kaç?</h3>

  <div class="sf-size-grid"></div>

  <div class="sf-selection-info" hidden aria-live="polite">
    <div class="sf-selection-name"></div>
    <div class="sf-selection-size"></div>
    <div class="sf-selection-price"></div>
  </div>

  <p class="sf-size-note">
    SmartFit'i mevcut ayakkabı tabanlığının yerine
    yerleştir. Ayakkabında yeterli alan olduğundan
    emin ol.
  </p>

  <button
    type="button"
    class="sf-button sf-add-product"
    disabled>
    Önce numaranı seç
  </button>

  <div class="sf-size-error" role="alert"></div>
`;

const restartButton = result.querySelector('.sf-restart');

restartButton.before(sizeSection);

const sizeGrid = sizeSection.querySelector('.sf-size-grid');

const addButton = sizeSection.querySelector('.sf-add-product');

const selectionInfo = sizeSection.querySelector(
  '.sf-selection-info'
);

const errorMessage = sizeSection.querySelector(
  '.sf-size-error'
);

let selectedVariant = null;

for (let size = 36; size <= 47; size++) {

  const variant = currentProduct.variants.find(item => {

    const numbers = item.title.match(/\d+/g);

    if (!numbers || numbers.length < 2) return false;

    return (
      size >= Number(numbers[0]) &&
      size <= Number(numbers[1])
    );

  });

  const sizeButton = document.createElement('button');

  sizeButton.type = 'button';
  sizeButton.className = 'sf-size-item';
  sizeButton.textContent = size;
  sizeButton.setAttribute('aria-pressed', 'false');

  if (!variant || !variant.available) {
    sizeButton.disabled = true;
    sizeButton.title = 'Stokta yok';
  }

  sizeButton.addEventListener('click', () => {

    sizeGrid.querySelectorAll('.sf-size-item').forEach(el => {
      el.classList.remove('selected');
      el.setAttribute('aria-pressed', 'false');
    });

    sizeButton.classList.add('selected');
    sizeButton.setAttribute('aria-pressed', 'true');

    selectedVariant = variant;

    selectionInfo.hidden = false;

    selectionInfo.querySelector(
      '.sf-selection-name'
    ).textContent = product.name;

    selectionInfo.querySelector(
      '.sf-selection-size'
    ).textContent = `Beden: ${variant.title}`;

    selectionInfo.querySelector(
      '.sf-selection-price'
    ).textContent = variant.formattedPrice;

    addButton.disabled = false;
    addButton.textContent = "Bu SmartFit'i Seç";

    errorMessage.textContent = '';

  });

  sizeGrid.appendChild(sizeButton);

}

if (!sizeGrid.querySelector('button:not(:disabled)')) {
  errorMessage.textContent =
    'Bu model için uygun stok bulunamadı.';
}

addButton.addEventListener('click', async () => {

  if (!selectedVariant || addButton.disabled) return;

  addButton.disabled = true;
  addButton.textContent = 'Sepete ekleniyor...';

  const root = window.Shopify?.routes?.root || '/';

  try {

    const response = await fetch(root + 'cart/add.js', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        items: [
          {
            id: selectedVariant.id,
            quantity: 1
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.description || 'Ürün sepete eklenemedi.'
      );
    }

    window.location.href = root + 'cart';

  } catch (error) {

    errorMessage.textContent = error.message;

    addButton.disabled = false;
    addButton.textContent = "Bu SmartFit'i Seç";

  }

});

      result.querySelector('.sf-restart').onclick = referral?.restart || startTest;

      result.querySelector('.sf-back-home').onclick = () => {
        if (referral) referral.home();
        else showScreen(home);

        app.querySelector('#modeller').scrollIntoView({
          behavior: 'smooth'
        });
      };
    }

    const referral = window.smartFitReferral?.({
      app, quiz, startTest,
      showPicker: () => showScreen(quiz),
      goHome: () => showScreen(home)
    });

    app.querySelectorAll('.sf-start-test').forEach(button => {
      button.addEventListener('click', referral?.enter || startTest);
    });
  }

  initSmartFit();

  document.addEventListener('shopify:section:load', initSmartFit);
})();

/* SmartFit sayfasına özel popup gizleme */

(() => {
  if (!document.getElementById('smartfit-stand')) return;

  const observed = new WeakSet();

  function hideWidgets(root) {
    root.querySelectorAll('button, [role="button"]').forEach(el => {
      const text = el.textContent.trim().replace(/\s+/g, ' ');

      if (
        text.includes('Tavsiyelerimiz') ||
        text.includes('%10 indirimi yakala')
      ) {
        el.style.setProperty('display', 'none', 'important');
      }
    });

    root.querySelectorAll('[role="dialog"], dialog').forEach(el => {
      const text = el.textContent.replace(/\s+/g, ' ');

      if (text.includes('%10 Hoş Geldin İndirimi')) {
        const close = el.querySelector(
          '[aria-label="Close"], [aria-label="Kapat"], ' +
          '[aria-label="Close dialog"], [aria-label="Formu kapat"]'
        );

        if (close) {
          close.click();
        }
      }
    });

    root.querySelectorAll('*').forEach(el => {
      if (el.shadowRoot) observe(el.shadowRoot);
    });
  }

  function observe(root) {
    if (observed.has(root)) return;
    observed.add(root);

    const observer = new MutationObserver(() => {
      hideWidgets(root);
    });

    observer.observe(root, {
      childList: true,
      subtree: true
    });

    hideWidgets(root);
  }

  observe(document.body);
})();