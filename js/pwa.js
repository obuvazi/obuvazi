(() => {
  const APP_NAME = 'Obuvazi';
  const SW_PATH = './service-worker.js';
  const INSTALL_DISMISSAL_KEY = 'obuvazi-install-dismissed-until';

  const isAppInstalled = () => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches;
    const navigatorStandalone = window.navigator.standalone === true;
    const isInstalled = standalone || navigatorStandalone;
    return isInstalled;
  };

  const createInstallPrompt = () => {
    if (document.getElementById('obuvazi-install-button')) {
      return document.getElementById('obuvazi-install-button');
    }

    const button = document.createElement('div');
    button.id = 'obuvazi-install-button';
    button.setAttribute('role', 'region');
    button.setAttribute('aria-label', `Install ${APP_NAME}`);
    button.className = 'fixed left-1/2 top-1/2 z-50 hidden w-[min(92vw,26rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 text-left shadow-[0_2rem_3rem_rgba(15,23,42,0.18)] transition-all duration-300 md:top-auto md:bottom-5 md:translate-y-0';
    button.hidden = true;
    button.innerHTML = `
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-700 text-lg text-white">
            <i class="bi bi-download"></i>
          </div>
          <div>
            <div class="text-base font-black text-slate-900">Install app</div>
            <div class="text-xs font-medium text-slate-500">Add Obuvazi to your home screen</div>
          </div>
        </div>
        <button type="button" data-install-dismiss aria-label="Dismiss install prompt" class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><i class="bi bi-x-lg"></i></button>
      </div>
      <div class="flex items-center justify-end gap-2">
        <button type="button" data-install-dismiss class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600">Later</button>
        <button type="button" data-install-action class="rounded-xl bg-blue-700 px-3 py-2 text-xs font-bold text-white">Install</button>
      </div>
    `;
    document.body.appendChild(button);
    return button;
  };

  const createNetworkStatus = () => {
    if (document.getElementById('obuvazi-network-status')) {
      return document.getElementById('obuvazi-network-status');
    }

    const status = document.createElement('div');
    status.id = 'obuvazi-network-status';
    status.className = 'fixed bottom-4 left-1/2 z-[70] hidden max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-[0_1rem_3rem_rgba(15,23,42,.22)] backdrop-blur md:left-auto md:right-5 md:max-w-sm md:translate-x-0';
    status.setAttribute('role', 'status');
    document.body.appendChild(status);
    return status;
  };

  const registerServiceWorker = async () => {
    if (!('serviceWorker' in navigator)) {
      return;
    }

    try {
      const registration = await navigator.serviceWorker.register(SW_PATH, {
        scope: './',
        updateViaCache: 'none'
      });

      registration.addEventListener('updatefound', () => {
        const installingWorker = registration.installing;
        if (!installingWorker) return;

        installingWorker.addEventListener('statechange', () => {
          if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
            handleServiceWorkerUpdate(registration);
          }
        });
      });

      let shouldReloadForUpdate = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (shouldReloadForUpdate) window.location.reload();
      });
      registration.__reloadAfterUpdate = () => { shouldReloadForUpdate = true; };

      if (registration.waiting) {
        handleServiceWorkerUpdate(registration);
      }
    } catch (error) {
      console.warn('[PWA] Service worker registration failed:', error);
    }
  };

  const handleServiceWorkerUpdate = async (registration) => {
    const awaiting = registration.waiting;
    if (!awaiting) return;

    let shouldUpdate = false;
    if (typeof Swal !== 'undefined') {
      const result = await Swal.fire({
        title: 'Update available',
        text: 'A new version of Obuvazi is ready. Update now?',
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: 'Update',
        cancelButtonText: 'Later',
        confirmButtonColor: '#FF5A1F',
        reverseButtons: true,
        allowOutsideClick: false
      });
      shouldUpdate = result.isConfirmed;
    } else {
      shouldUpdate = window.confirm('A new version of Obuvazi is ready. Update now?');
    }

    if (!shouldUpdate) return;
    registration.__reloadAfterUpdate?.();
    awaiting.postMessage({ type: 'SKIP_WAITING' });
  };

  const setupInstallPrompt = () => {
    const installButton = createInstallPrompt();
    if (!installButton) return;
    const installAction = installButton.querySelector('[data-install-action]');
    const dismissActions = installButton.querySelectorAll('[data-install-dismiss]');
    const installDescription = installButton.querySelector('.text-xs.font-medium');
    const isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent)
      || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);

    let deferredPrompt = null;

    const hideInstallButton = () => {
      installButton.classList.add('hidden');
      installButton.hidden = true;
      installButton.setAttribute('aria-hidden', 'true');
    };

    const showInstallButton = () => {
      let dismissedUntil = 0;
      try {
        dismissedUntil = Number(localStorage.getItem(INSTALL_DISMISSAL_KEY) || 0);
      } catch (error) {
        console.warn('[PWA] Could not read install prompt preference:', error);
      }
      if (isAppInstalled() || dismissedUntil > Date.now()) {
        hideInstallButton();
        return;
      }

      installButton.classList.remove('hidden');
      installButton.hidden = false;
      installButton.setAttribute('aria-hidden', 'false');
    };

    const syncInstallButtonState = () => {
      if (isAppInstalled()) {
        hideInstallButton();
        return;
      }

      if (deferredPrompt || isIOS) {
        showInstallButton();
      } else {
        hideInstallButton();
      }
    };

    if (isAppInstalled()) {
      hideInstallButton();
    }

    const standaloneMedia = window.matchMedia ? window.matchMedia('(display-mode: standalone)') : null;
    if (standaloneMedia && typeof standaloneMedia.addEventListener === 'function') {
      standaloneMedia.addEventListener('change', syncInstallButtonState);
    } else if (standaloneMedia && typeof standaloneMedia.addListener === 'function') {
      standaloneMedia.addListener(syncInstallButtonState);
    }

    const mobileViewport = window.matchMedia ? window.matchMedia('(max-width: 767px)') : null;
    if (mobileViewport && typeof mobileViewport.addEventListener === 'function') {
      mobileViewport.addEventListener('change', syncInstallButtonState);
    } else if (mobileViewport && typeof mobileViewport.addListener === 'function') {
      mobileViewport.addListener(syncInstallButtonState);
    }

    syncInstallButtonState();

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      if (isAppInstalled()) {
        deferredPrompt = null;
        hideInstallButton();
        return;
      }

      deferredPrompt = event;
      syncInstallButtonState();
    });

    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      hideInstallButton();
      console.info('[PWA] App installed successfully.');
    });

    installAction?.addEventListener('click', async () => {
      if (!deferredPrompt) {
        if (isIOS && !isAppInstalled()) {
          window.alert('To install Obuvazi, open this page in Safari, tap Share, then choose “Add to Home Screen”.');
        } else {
          hideInstallButton();
        }
        return;
      }

      try {
        await deferredPrompt.prompt();
        const result = await deferredPrompt.userChoice;
        if (result.outcome === 'accepted') {
          console.info('[PWA] User accepted the install prompt.');
        }
      } catch (error) {
        console.warn('[PWA] Install prompt failed:', error);
        if (typeof Swal !== 'undefined') {
          await Swal.fire({
            title: 'Unable to install',
            text: 'Please use your browser menu to install Obuvazi.',
            icon: 'warning',
            confirmButtonColor: '#FF5A1F'
          });
        } else {
          window.alert('Please use your browser menu to install Obuvazi.');
        }
      } finally {
        deferredPrompt = null;
        hideInstallButton();
      }
    });

    dismissActions.forEach(action => action.addEventListener('click', () => {
      try {
        localStorage.setItem(INSTALL_DISMISSAL_KEY, String(Date.now() + 7 * 24 * 60 * 60 * 1000));
      } catch (error) {
        console.warn('[PWA] Could not save install prompt preference:', error);
      }
      hideInstallButton();
    }));

    if (isIOS && installDescription) {
      installDescription.textContent = 'Add Obuvazi to your home screen for a faster experience';
      if (installAction) installAction.textContent = 'How to install';
    }
  };

  const setupLazyImages = () => {
    const prepareImage = (image) => {
      if (!(image instanceof HTMLImageElement)) return;
      if (!image.hasAttribute('loading')) image.loading = 'lazy';
      image.decoding = 'async';
      if (!image.hasAttribute('data-lazy-fallback-bound')) {
        image.setAttribute('data-lazy-fallback-bound', 'true');
        image.addEventListener('error', () => {
          image.classList.add('opacity-0');
        }, { once: true });
      }
    };

    document.querySelectorAll('img').forEach(prepareImage);
    const observer = new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node instanceof HTMLImageElement) prepareImage(node);
          if (node instanceof HTMLElement) node.querySelectorAll('img').forEach(prepareImage);
        });
      });
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  };

  const setupNetworkStatus = () => {
    const status = createNetworkStatus();
    if (!status) return;

    const setStatus = (online) => {
      const text = online ? 'You\'re back online.' : 'You are offline. Saved items remain available.';
      status.innerHTML = `<i class="bi ${online ? 'bi-wifi' : 'bi-wifi-off'} text-lg ${online ? 'text-emerald-600' : 'text-amber-600'}"></i><span>${text}</span>`;
      status.classList.remove('hidden');
      status.classList.add('flex');
      status.classList.remove('hidden');
      status.classList.toggle('text-emerald-700', online);
      status.classList.toggle('text-amber-700', !online);
      status.classList.toggle('border-emerald-200', online);
      status.classList.toggle('border-amber-200', !online);
      status.classList.toggle('bg-emerald-50', online);
      status.classList.toggle('bg-amber-50', !online);
      setTimeout(() => {
        status.classList.add('hidden');
        status.classList.remove('flex');
      }, online ? 2500 : 4000);
    };

    if (!navigator.onLine) setStatus(false);
    window.addEventListener('online', () => setStatus(true));
    window.addEventListener('offline', () => setStatus(false));
  };

  const init = async () => {
    if (typeof Swal === 'undefined') {
      console.info('[PWA] SweetAlert2 unavailable; using the browser update confirmation.');
    }

    setupNetworkStatus();
    setupInstallPrompt();
    setupLazyImages();
    await registerServiceWorker();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
