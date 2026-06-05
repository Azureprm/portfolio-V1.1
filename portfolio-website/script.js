/**
 * Developer OS - Draggable Window Management & Terminal Logic
 */

let activeZIndex = 100;

document.addEventListener('DOMContentLoaded', () => {
  initClock();
  initDraggability();
  initMenuBar();
  initBootScreen();
});

/* ==========================================================================
   0. PC Boot up Screen Sequence
   ========================================================================== */
function initBootScreen() {
  const bootScreen = document.getElementById('boot-screen');
  if (!bootScreen) {
    initWindows();
    return;
  }

  let isBooted = false;

  const triggerBoot = () => {
    if (isBooted) return;
    isBooted = true;

    // Remove event listeners
    window.removeEventListener('keydown', triggerBoot);
    window.removeEventListener('click', triggerBoot);

    const promptText = bootScreen.querySelector('.boot-prompt-text');
    if (promptText) {
      promptText.textContent = "LOADING SYSTEM KERNEL...";
      promptText.classList.add('booting-active');
    }

    // Add classic BIOS booting console prints
    const biosInfo = bootScreen.querySelector('.bios-info');
    if (biosInfo) {
      setTimeout(() => {
        const p1 = document.createElement('p');
        p1.className = 'bios-line';
        p1.textContent = 'loading kernel modules... done';
        biosInfo.appendChild(p1);
      }, 300);
      
      setTimeout(() => {
        const p2 = document.createElement('p');
        p2.className = 'bios-line';
        p2.textContent = 'mounting storage directories... done';
        biosInfo.appendChild(p2);
      }, 650);

      setTimeout(() => {
        const p3 = document.createElement('p');
        p3.className = 'bios-line font-accent';
        p3.textContent = 'starting desktop server...';
        biosInfo.appendChild(p3);
      }, 900);
    }

    // Delay to simulate boot before fading out
    setTimeout(() => {
      bootScreen.classList.add('boot-fade-out');
      
      // Complete removal and window initialization
      setTimeout(() => {
        bootScreen.style.display = 'none';
        initWindows();
      }, 600);
    }, 1600);
  };

  window.addEventListener('keydown', triggerBoot);
  window.addEventListener('click', triggerBoot);
}

/* ==========================================================================
   1. Live Clock System
   ========================================================================== */
function initClock() {
  const timeElement = document.getElementById('live-time');
  if (!timeElement) return;

  const updateTime = () => {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // convert 0 to 12
    timeElement.textContent = `${hours}:${minutes} ${ampm}`;
  };

  updateTime();
  setInterval(updateTime, 60000);
}

/* ==========================================================================
   2. Window Launcher & Focus System
   ========================================================================== */
function initWindows() {
  const desktopIcons = document.querySelectorAll('.desktop-icon');
  const dockItems = document.querySelectorAll('.dock-item');
  const windows = document.querySelectorAll('.os-window');

  // 1. Desktop Icon Click Triggers
  desktopIcons.forEach(icon => {
    icon.addEventListener('click', (e) => {
      // Toggle selection styling on single click
      desktopIcons.forEach(i => i.classList.remove('selected'));
      icon.classList.add('selected');
      
      e.stopPropagation();
    });

    icon.addEventListener('dblclick', () => {
      const target = icon.getAttribute('data-target');
      window.openWindow(target);
    });

    // Touch support for mobile: single tap opens window
    icon.addEventListener('touchend', () => {
      const target = icon.getAttribute('data-target');
      setTimeout(() => window.openWindow(target), 50);
    });
  });

  // Clear icon selections on empty desktop clicks
  document.getElementById('desktop').addEventListener('click', () => {
    desktopIcons.forEach(i => i.classList.remove('selected'));
  });

  // 2. Dock Item Click Triggers
  dockItems.forEach(item => {
    item.addEventListener('click', () => {
      const target = item.getAttribute('data-target');
      const win = document.getElementById(target);
      
      if (win.classList.contains('active-window')) {
        // If already active, minimize it
        minimizeWindow(target);
      } else {
        // If closed or backgrounded, focus it
        window.openWindow(target);
      }
    });
  });

  // 3. Focus Window on clicking its body
  windows.forEach(win => {
    win.addEventListener('mousedown', () => {
      window.openWindow(win.id);
    });
  });

  // Initially launch the "About Me" window so the desktop isn't blank
  setTimeout(() => {
    window.openWindow('window-about');
  }, 600);
}

// Global Open / Focus Handler
window.openWindow = function(windowId) {
  const win = document.getElementById(windowId);
  if (!win) return;

  const windows = document.querySelectorAll('.os-window');
  const dockItems = document.querySelectorAll('.dock-item');

  // Remove active state from all windows & docks
  windows.forEach(w => w.classList.remove('active-window'));
  dockItems.forEach(d => d.classList.remove('window-active'));

  // Focus target window
  activeZIndex++;
  win.style.zIndex = activeZIndex;
  win.classList.add('open');
  win.classList.add('active-window');

  // Update Dock indicators
  const dockItem = document.querySelector(`.dock-item[data-target="${windowId}"]`);
  if (dockItem) {
    dockItem.classList.add('window-open');
    dockItem.classList.add('window-active');
  }

  // Update Top Menu Bar active app name
  const titleElement = win.querySelector('.window-title');
  const appIndicator = document.getElementById('active-app-indicator');
  if (titleElement && appIndicator) {
    const cleanTitle = titleElement.textContent.split(' - ')[0];
    appIndicator.textContent = cleanTitle;
  }
};

// Global Close Handler
window.closeWindow = function(windowId) {
  const win = document.getElementById(windowId);
  if (!win) return;

  win.classList.remove('open');
  win.classList.remove('active-window');

  // Reset dock indicators
  const dockItem = document.querySelector(`.dock-item[data-target="${windowId}"]`);
  if (dockItem) {
    dockItem.classList.remove('window-open');
    dockItem.classList.remove('window-active');
  }
};

// Global Minimize Handler (acts identical to close in this layout)
window.minimizeWindow = function(windowId) {
  window.closeWindow(windowId);
};

// Close All Active Windows
window.closeAllWindows = function() {
  const windows = document.querySelectorAll('.os-window');
  windows.forEach(win => {
    window.closeWindow(win.id);
  });
};

// Trigger BIOS OS Restart Easter Egg
window.triggerOSRestart = function() {
  const bootScreen = document.getElementById('boot-screen');
  if (!bootScreen) return;

  // Reset bootscreen state
  bootScreen.classList.remove('boot-fade-out');
  bootScreen.style.display = 'flex';

  // Clear previous additions to bios log
  const biosInfo = bootScreen.querySelector('.bios-info');
  if (biosInfo) {
    const lines = biosInfo.querySelectorAll('.bios-line');
    lines.forEach((line, idx) => {
      if (idx >= 5) line.remove();
    });
  }

  const promptText = bootScreen.querySelector('.boot-prompt-text');
  if (promptText) {
    promptText.textContent = "[ PRESS ANY KEY OR CLICK TO BOOT ]";
    promptText.classList.remove('booting-active');
  }

  // Close all open windows
  window.closeAllWindows();

  // Re-run boot sequence listener
  initBootScreen();
};

// Initialize interactive top menu bar dropdowns
function initMenuBar() {
  const menuTriggers = document.querySelectorAll('.menu-trigger');
  
  menuTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const parent = trigger.parentElement;
      const wasActive = parent.classList.contains('active');
      
      // Close all dropdowns
      document.querySelectorAll('.menu-item-container').forEach(c => c.classList.remove('active'));
      
      // Toggle current
      if (!wasActive) {
        parent.classList.add('active');
      }
    });
  });

  // Close dropdowns on clicking outside
  document.addEventListener('click', () => {
    document.querySelectorAll('.menu-item-container').forEach(c => c.classList.remove('active'));
  });
}

/* ==========================================================================
   3. Draggable Windows System (Classic Desktop Feel)
   ========================================================================== */
function initDraggability() {
  const windows = document.querySelectorAll('.os-window');

  windows.forEach(win => {
    const header = win.querySelector('.window-header');
    if (!header) return;

    let isDragging = false;
    let startX, startY, initialLeft, initialTop;

    const dragStart = (e) => {
      // Don't drag if clicking controls
      if (e.target.closest('.window-controls')) return;

      isDragging = true;
      
      // Handle touch coordinates vs mouse coordinates
      const clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
      const clientY = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;

      startX = clientX;
      startY = clientY;

      const rect = win.getBoundingClientRect();
      initialLeft = rect.left;
      initialTop = rect.top;

      // Bring window to front
      activeZIndex++;
      win.style.zIndex = activeZIndex;
      windows.forEach(w => w.classList.remove('active-window'));
      win.classList.add('active-window');

      document.addEventListener('mousemove', dragMove);
      document.addEventListener('mouseup', dragEnd);
      document.addEventListener('touchmove', dragMove, { passive: false });
      document.addEventListener('touchend', dragEnd);
    };

    const dragMove = (e) => {
      if (!isDragging) return;
      if (e.cancelable) e.preventDefault();

      const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
      const clientY = e.type === 'touchmove' ? e.touches[0].clientY : e.clientY;

      const deltaX = clientX - startX;
      const deltaY = clientY - startY;

      win.style.left = `${initialLeft + deltaX}px`;
      win.style.top = `${initialTop + deltaY}px`;
    };

    const dragEnd = () => {
      isDragging = false;
      document.removeEventListener('mousemove', dragMove);
      document.removeEventListener('mouseup', dragEnd);
      document.removeEventListener('touchmove', dragMove);
      document.removeEventListener('touchend', dragEnd);
    };

    header.addEventListener('mousedown', dragStart);
    header.addEventListener('touchstart', dragStart, { passive: true });
  });
}

/* ==========================================================================
   4. Contacts Directory System (Copy-to-Clipboard)
   ========================================================================== */
window.copyContact = function(elementId, btn) {
  const textVal = document.getElementById(elementId).textContent.trim();
  navigator.clipboard.writeText(textVal).then(() => {
    const originalText = btn.innerHTML;
    btn.innerHTML = "✓ Copied!";
    btn.style.background = "#27C93F";
    btn.style.borderColor = "#27C93F";
    btn.style.color = "#FFF";
    
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.style.background = "";
      btn.style.borderColor = "";
      btn.style.color = "";
    }, 1500);
  });
};

/* ==========================================================================
   5. System Amplifier Dynamic Power Mode
   ========================================================================== */
window.toggleAmplifier = function(toggle) {
  const skillTiles = document.querySelectorAll('.skill-tile');
  const skillsWindow = document.getElementById('window-skills');
  const ampPanel = document.querySelector('.ai-supercharger-panel');
  const ampInstruction = document.querySelector('.amplifier-instruction');
  const ampTitle = document.querySelector('.ai-supercharger-panel h4');
  
  if (!skillTiles.length) return;

  const ampText = "Since I have a solid foundation of syntax and basic knowledge, with the help of my adaptability and skill to learn things fast with AI, the limits are gone and I can go beyond what I can do with only myself and build much faster and efficiently.";

  // Visual surge effect (neon purple outline flash and window impulse)
  if (skillsWindow) {
    skillsWindow.style.boxShadow = toggle.checked 
      ? '0 0 35px rgba(157, 78, 221, 0.7)' 
      : '0 15px 50px rgba(0, 0, 0, 0.5)';
    skillsWindow.style.borderColor = toggle.checked ? 'var(--color-purple)' : 'var(--border-glass-active)';
    
    // Physical power surge visual pop
    skillsWindow.style.transform = 'scale(1.02)';
    setTimeout(() => {
      skillsWindow.style.transform = 'scale(1)';
    }, 150);
  }

  if (toggle.checked) {
    if (ampPanel) ampPanel.classList.add('amplified');
    if (ampInstruction) {
      if (!ampInstruction.hasAttribute('data-normal')) {
        ampInstruction.setAttribute('data-normal', ampInstruction.textContent.trim());
      }
      ampInstruction.textContent = ampText;
      ampInstruction.style.color = "var(--text-bright)";
      ampInstruction.style.fontStyle = "italic";
    }
    if (ampTitle) ampTitle.style.color = "var(--color-cyan)";

    skillTiles.forEach(tile => {
      tile.classList.add('amplified');

      // 1. Overcharge Dots
      const dots = tile.querySelector('.indicator-dots');
      if (dots) {
        if (!dots.hasAttribute('data-original-html')) {
          dots.setAttribute('data-original-html', dots.innerHTML);
        }
        // AI skill card is already overcharged, don't override it
        if (tile.getAttribute('data-skill') !== 'ai') {
          dots.innerHTML = `
            <span class="dot overcharged"></span>
            <span class="dot overcharged"></span>
            <span class="dot overcharged"></span>
          `;
        }
      }

      // 2. Maximize Rating Badge
      const badge = tile.querySelector('.rating-badge');
      if (badge) {
        if (!badge.hasAttribute('data-original-text')) {
          badge.setAttribute('data-original-text', badge.textContent.trim());
        }
        badge.textContent = "+++";
        badge.style.color = "var(--color-cyan)";
      }
    });
  } else {
    if (ampPanel) ampPanel.classList.remove('amplified');
    if (ampInstruction && ampInstruction.hasAttribute('data-normal')) {
      ampInstruction.textContent = ampInstruction.getAttribute('data-normal');
      ampInstruction.style.color = "";
      ampInstruction.style.fontStyle = "";
    }
    if (ampTitle) ampTitle.style.color = "";

    skillTiles.forEach(tile => {
      tile.classList.remove('amplified');

      // 1. Restore Dots
      const dots = tile.querySelector('.indicator-dots');
      if (dots && dots.hasAttribute('data-original-html')) {
        dots.innerHTML = dots.getAttribute('data-original-html');
      }

      // 2. Restore Rating Badge
      const badge = tile.querySelector('.rating-badge');
      if (badge && badge.hasAttribute('data-original-text')) {
        badge.textContent = badge.getAttribute('data-original-text');
        badge.style.color = "";
      }
    });
  }
};
