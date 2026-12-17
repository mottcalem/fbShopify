/* ====================================
   SMARTFIT QUIZ
   ==================================== */

#smartfit-stand .sf-quiz-inner,
#smartfit-stand .sf-result-inner {
  padding: 24px 20px 48px;
  animation: sfFadeIn 0.3s ease;
}

@keyframes sfFadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

#smartfit-stand .sf-quiz-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

#smartfit-stand .sf-back {
  display: flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: none;
  padding: 6px 0;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  color: #192b33;
  cursor: pointer;
}

#smartfit-stand .sf-back span {
  font-size: 23px;
  line-height: 1;
}

#smartfit-stand .sf-counter {
  font-size: 14px;
  font-weight: 600;
  color: #365f70;
}

/* PROGRESS */

#smartfit-stand .sf-progress {
  height: 5px;
  width: 100%;
  border-radius: 20px;
  background: #dfe6e6;
  overflow: hidden;
}

#smartfit-stand .sf-progress-fill {
  height: 100%;
  background: #182f5d;
  border-radius: 20px;
  transition: width 0.3s ease;
}

/* HEADINGS */

#smartfit-stand .sf-quiz-heading {
  margin: 42px 0 38px;
}

#smartfit-stand .sf-quiz-heading h1,
#smartfit-stand .sf-result-inner h1 {
  color: #192b33;
  font-size: 36px;
  line-height: 1.13;
  font-weight: 700;
  letter-spacing: -1.8px;
}

#smartfit-stand .sf-quiz-heading h1 span,
#smartfit-stand .sf-result-inner h1 span {
  color: #365f70;
}

#smartfit-stand .sf-quiz-heading p {
  margin-top: 12px;
  font-size: 16px;
  color: #52636b;
}

#smartfit-stand .sf-question h2 {
  margin-bottom: 20px;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.7px;
}

/* OPTIONS */

#smartfit-stand .sf-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

#smartfit-stand .sf-option {
  display: flex;
  align-items: center;
  gap: 15px;

  width: 100%;
  min-height: 68px;
  padding: 16px 18px;

  background: #fff;
  border: 1.5px solid #dfe5e5;
  border-radius: 16px;

  font-family: inherit;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.35px;
  line-height: 1.4;
  text-align: left;
  color: #192b33;

  cursor: pointer;
  transition: all 0.2s ease;
}

#smartfit-stand .sf-option:hover {
  border-color: #365f70;
  background: #f8fbfc;
}

#smartfit-stand .sf-option.is-selected {
  border-color: #182f5d;
  background: #edf2fa;
}

#smartfit-stand .sf-option:disabled {
  opacity: 1;
}

#smartfit-stand .sf-radio {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 21px;
  height: 21px;
  flex-shrink: 0;
  border: 1.5px solid #b8c6cc;
  border-radius: 50%;
}

#smartfit-stand .is-selected .sf-radio {
  border-color: #182f5d;
}

#smartfit-stand .is-selected .sf-radio::after {
  content: "";
  width: 11px;
  height: 11px;
  background: #182f5d;
  border-radius: 50%;
}

#smartfit-stand .sf-disclaimer {
  margin-top: 32px;
  color: #68797e;
  font-size: 12px;
  line-height: 1.6;
  text-align: center;
}

/* ====================================
   SMARTFIT RESULT
   ==================================== */

#smartfit-stand .sf-result-inner h1 {
  margin: 32px 0 24px;
}

#smartfit-stand .sf-result-image {
  overflow: hidden;
  border-radius: 22px;
  margin-bottom: 24px;
  background: #e4eeef;
}

#smartfit-stand .sf-result-image img {
  width: 100%;
  aspect-ratio: 1.55 / 1;
  object-fit: cover;
}

#smartfit-stand .sf-result-inner h2 {
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -1.3px;
  line-height: 1.2;
}

#smartfit-stand .sf-result-subtitle {
  margin-top: 8px;
  font-size: 17px;
  color: #365f70;
}

#smartfit-stand .sf-features {
  list-style: none;
  padding: 0;
  margin: 22px 0;
}

#smartfit-stand .sf-features li {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  font-size: 15px;
  color: #344b55;
}

#smartfit-stand .sf-features li::before {
  content: "✓";
  display: grid;
  place-items: center;
  width: 23px;
  height: 23px;
  border-radius: 50%;
  background: #deede9;
  color: #167765;
  font-size: 13px;
  font-weight: 700;
}

#smartfit-stand .sf-other {
  display: block;
  width: 100%;
  margin-top: 18px;
  padding: 10px;
  border: 0;
  background: transparent;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  text-decoration: underline;
  color: #365f70;
  cursor: pointer;
}

@media (prefers-reduced-motion: reduce) {
  #smartfit-stand *,
  #smartfit-stand *::before,
  #smartfit-stand *::after {
    animation: none !important;
    transition: none !important;
  }
}