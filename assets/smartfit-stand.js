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
          showScreen(home);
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

      result.querySelector('.sf-restart').onclick = startTest;

      result.querySelector('.sf-back-home').onclick = () => {
        showScreen(home);

        app.querySelector('#modeller').scrollIntoView({
          behavior: 'smooth'
        });
      };
    }

    app.querySelectorAll('.sf-start-test').forEach(button => {
      button.addEventListener('click', startTest);
    });
  }

  initSmartFit();

  document.addEventListener('shopify:section:load', initSmartFit);
})();