(function () {
  'use strict';

  const HIDE_STYLE = 'display: none !important';

  const selectorsToHide = [
    '#comments',
    '#secondary',
    'ytd-toggle-button-renderer',
    'ytd-button-renderer[aria-label*="Share"]',
    'ytd-button-renderer[aria-label*="Clip"]',
    'ytd-button-renderer[aria-label*="Thanks"]',
    '#description'
  ];

  function hideElements() {
    selectorsToHide.forEach(selector => {
      document.querySelectorAll(selector).forEach(el => {
        el.style.cssText = HIDE_STYLE;
      });
    });
  }

  function restoreElements() {
    selectorsToHide.forEach(selector => {
      document.querySelectorAll(selector).forEach(el => {
        el.style.cssText = '';
      });
    });
  }

  function injectNotesUI() {
    if (document.getElementById('learning-notes-box')) return;

    const container = document.querySelector('#primary-inner');
    if (!container) return;

    const box = document.createElement('div');
    box.id = 'learning-notes-box';
    box.style.cssText = `
      background:#ffffff;
      border:1px solid #e5e7eb;
      border-radius:8px;
      padding:12px;
      margin-top:12px;
      color:#020617;
      box-sizing:border-box;
      width:100%;
      max-width:100%;
      overflow:hidden;

      opacity:0;
      transform:translateY(6px);
      transition:opacity 0.25s ease, transform 0.25s ease;
    `;

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <strong>Learning Notes</strong>
        <button id="clear-notes-btn"
          style="
            background:#ef4444;
            border:none;
            color:white;
            padding:4px 8px;
            border-radius:6px;
            cursor:pointer;
            font-size:12px;
            transition:transform 0.12s ease, opacity 0.12s ease;
          ">
          Clear
        </button>
      </div>

      <textarea
        id="learning-notes-input"
        placeholder="Write your thoughts here…"
        style="
          width:100%;
          max-width:100%;
          box-sizing:border-box;
          min-height:120px;
          border:1px solid #d1d5db;
          border-radius:6px;
          padding:8px;
          resize:vertical;
          font-size:14px;
          outline:none;
          transition:border-color 0.2s ease, box-shadow 0.2s ease;
        "
      ></textarea>
    `;

    container.prepend(box);


    requestAnimationFrame(() => {
      box.style.opacity = '1';
      box.style.transform = 'translateY(0)';
    });

    const textarea = box.querySelector('#learning-notes-input');
    const clearBtn = box.querySelector('#clear-notes-btn');


    textarea.addEventListener('focus', () => {
      textarea.style.borderColor = '#22c55e';
      textarea.style.boxShadow = '0 0 0 2px rgba(34,197,94,0.2)';
    });

    textarea.addEventListener('blur', () => {
      textarea.style.borderColor = '#d1d5db';
      textarea.style.boxShadow = 'none';
    });


    clearBtn.addEventListener('mouseenter', () => {
      clearBtn.style.opacity = '0.9';
    });

    clearBtn.addEventListener('mouseleave', () => {
      clearBtn.style.opacity = '1';
      clearBtn.style.transform = 'scale(1)';
    });

    clearBtn.addEventListener('mousedown', () => {
      clearBtn.style.transform = 'scale(0.95)';
    });

    clearBtn.addEventListener('mouseup', () => {
      clearBtn.style.transform = 'scale(1)';
      textarea.value = '';
    });
  }

  function removeNotesUI() {
    const box = document.getElementById('learning-notes-box');
    if (!box) return;

    box.style.opacity = '0';
    box.style.transform = 'translateY(6px)';
    setTimeout(() => box.remove(), 200);
  }

  function applyMode(enabled) {
    if (enabled) {
      hideElements();
      injectNotesUI();
    } else {
      restoreElements();
      removeNotesUI();
    }
  }

  function sync() {
    chrome.storage.local.get(['enabled'], res => {
      applyMode(res.enabled ?? true);
    });
  }

  sync();

  chrome.storage.onChanged.addListener(changes => {
    if (changes.enabled) {
      applyMode(changes.enabled.newValue);
    }
  });

  new MutationObserver(sync).observe(document.body, {
    childList: true,
    subtree: true
  });

})();
