(() => {
  const MAX_FOUNDERS = 3;
  const STORAGE_KEYS = {
    USERS: "edu_platform_users_v1",
    SESSION: "edu_platform_session_v1",
    SECTIONS: "edu_platform_sections_v1"
  };

  const memoryStore = {};
  function readStore(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return key in memoryStore ? memoryStore[key] : fallback;
    }
  }

  function writeStore(key, value) {
    memoryStore[key] = value;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Fallback to in-memory store when storage is restricted
    }
  }

  const DEFAULT_SECTIONS = [
    {
      id: "html-css",
      name: "HTML و CSS",
      description: "أساسيات بناء صفحات الويب وتنسيقها باستخدام HTML و CSS.",
      items: [
        {
          id: "hc-1",
          type: "explanation",
          title: "مقدمة في HTML: هيكل الصفحة والوسوم الأساسية",
          body: "تُستخدم لغة HTML لتحديد هيكل صفحة الويب وعناصرها مثل العناوين والفقرات والروابط والصور. يبدأ كل مستند بوسم <!DOCTYPE html> ثم <html> وبداخله <head> للمعلومات التعريفية و <body> للمحتوى الظاهر للمستخدم.",
          code: "<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>صفحتي الأولى</title>\n</head>\n<body>\n  <h1>مرحباً بكم</h1>\n  <p>هذه فقرة نصية داخل الصفحة.</p>\n  <a href=\"https://developer.mozilla.org\">مرجع الويب</a>\n</body>\n</html>"
        },
        {
          id: "hc-2",
          type: "explanation",
          title: "أساسيات CSS: الألوان والخطوط والتخطيط (Flexbox)",
          body: "تتحكم لغة CSS في الشكل البصري لعناصر HTML مثل الألوان، المسافات الداخلية (padding) والخارجية (margin)، والخطوط. لتوزيع العناصر بمرونة في صف أو عمود نستخدم display: flex.",
          code: "body {\n  font-family: sans-serif;\n  background-color: #0f172a;\n  color: #f1f5f9;\n}\n\n.card-row {\n  display: flex;\n  gap: 16px;\n  flex-wrap: wrap;\n}"
        },
        {
          id: "hc-3",
          type: "book",
          title: "مرجع MDN لتعلم HTML و CSS",
          body: "دليل مرجعي شامل ومجاني لتعلم عناصر HTML وقواعد CSS خطوة بخطوة.",
          url: "https://developer.mozilla.org/en-US/docs/Learn_web_development"
        }
      ]
    },
    {
      id: "python",
      name: "Python (بايثون)",
      description: "تعلم أساسيات البرمجة بلغة بايثون من الصفر: المتغيرات، الشروط، الحلقات، والدوال.",
      items: [
        {
          id: "py-1",
          type: "explanation",
          title: "المتغيرات وأنواع البيانات في بايثون",
          body: "لا تحتاج بايثون إلى تحديد نوع المتغير مسبقاً؛ يكفي كتابة اسم المتغير وإسناد القيمة له مباشرة. أهم الأنواع الأساسية: النصوص (str)، الأعداد الصحيحة (int)، الأعداد العشرية (float)، والقيم المنطقية (bool).",
          code: "name = \"أحمد\"\nage = 20\nscore = 95.5\nis_active = True\n\nprint(f\"مرحباً {name}، عمرك {age} سنة\")"
        },
        {
          id: "py-2",
          type: "explanation",
          title: "الجمل الشرطية والحلقات التكرارية والدوال",
          body: "تعتمد بايثون على المسافات البادئة (Indentation) لتحديد نطاق الكود داخل الشروط (if/elif/else) والحلقات (for/while) والدوال (def).",
          code: "def check_grade(mark):\n    if mark >= 50:\n        return \"ناجح\"\n    return \"راسب\"\n\nstudents = [80, 45, 92]\nfor s in students:\n    print(s, check_grade(s))"
        },
        {
          id: "py-3",
          type: "book",
          title: "التوثيق الرسمي للغة بايثون (Python Tutorial)",
          body: "المرجع الرسمي لأساسيات لغة بايثون وهياكل البيانات والوحدات البرمجية.",
          url: "https://docs.python.org/3/tutorial/"
        },
        {
          id: "py-4",
          type: "book",
          title: "مرجع بايثون العملي (W3Schools Python)",
          body: "أمثلة سريعة وتطبيقات عملية على القوائم والقواميس والدوال في بايثون.",
          url: "https://www.w3schools.com/python/"
        }
      ]
    }
  ];

  // State
  let users = readStore(STORAGE_KEYS.USERS, []);
  let currentUser = readStore(STORAGE_KEYS.SESSION, null);
  let sections = readStore(STORAGE_KEYS.SECTIONS, DEFAULT_SECTIONS);
  let selectedRole = "student";
  let authMode = "login";
  let activeSectionId = sections.length ? sections[0].id : "";
  let activeFilter = "all";

  // DOM Elements
  const authScreen = document.getElementById("auth-screen");
  const appScreen = document.getElementById("app-screen");
  const roleBtns = document.querySelectorAll(".role-btn");
  const authTabs = document.querySelectorAll(".auth-tab");
  const founderQuotaBox = document.getElementById("founder-quota-box");
  const authAlert = document.getElementById("auth-alert");
  const authForm = document.getElementById("auth-form");
  const authEmail = document.getElementById("auth-email");
  const authPassword = document.getElementById("auth-password");
  const authSubmitBtn = document.getElementById("auth-submit-btn");

  const userRoleBadge = document.getElementById("user-role-badge");
  const userEmailDisplay = document.getElementById("user-email-display");
  const logoutBtn = document.getElementById("logout-btn");
  const sectionTabs = document.getElementById("section-tabs");
  const openAddSectionBtn = document.getElementById("open-add-section-btn");
  const activeSectionTitle = document.getElementById("active-section-title");
  const activeSectionDesc = document.getElementById("active-section-desc");
  const adminSectionActions = document.getElementById("admin-section-actions");
  const openAddContentBtn = document.getElementById("open-add-content-btn");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const contentList = document.getElementById("content-list");

  // Content Modal Elements
  const contentModal = document.getElementById("content-modal");
  const closeContentModalBtn = document.getElementById("close-content-modal");
  const cancelContentModalBtn = document.getElementById("cancel-content-modal");
  const addContentForm = document.getElementById("add-content-form");
  const contentModalAlert = document.getElementById("content-modal-alert");
  const contentTypeSelect = document.getElementById("content-type");
  const contentTitleInput = document.getElementById("content-title");
  const contentBodyInput = document.getElementById("content-body");
  const contentCodeInput = document.getElementById("content-code");
  const contentUrlInput = document.getElementById("content-url");
  const contentFileInput = document.getElementById("content-file");
  const groupCode = document.getElementById("group-code");
  const groupUrl = document.getElementById("group-url");
  const groupFile = document.getElementById("group-file");
  const contentUrlLabel = document.getElementById("content-url-label");

  // Section Modal Elements
  const sectionModal = document.getElementById("section-modal");
  const closeSectionModalBtn = document.getElementById("close-section-modal");
  const cancelSectionModalBtn = document.getElementById("cancel-section-modal");
  const addSectionForm = document.getElementById("add-section-form");
  const sectionModalAlert = document.getElementById("section-modal-alert");
  const newSectionName = document.getElementById("new-section-name");
  const newSectionDesc = document.getElementById("new-section-desc");

  function getFounderCount() {
    return users.filter((u) => u.role === "founder").length;
  }

  function showAlert(el, message, type = "error") {
    el.textContent = message;
    el.className = `alert ${type === "success" ? "alert-success" : "alert-error"}`;
    el.classList.remove("hidden");
  }

  function hideAlert(el) {
    el.classList.add("hidden");
    el.textContent = "";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function extractYouTubeId(url) {
    if (!url) return null;
    try {
      const parsed = new URL(url.trim());
      if (parsed.hostname.includes("youtu.be")) {
        return parsed.pathname.slice(1).split("/")[0] || null;
      }
      if (parsed.hostname.includes("youtube.com")) {
        if (parsed.searchParams.get("v")) {
          return parsed.searchParams.get("v");
        }
        const parts = parsed.pathname.split("/").filter(Boolean);
        if (parts[0] === "embed" || parts[0] === "shorts") {
          return parts[1] || null;
        }
      }
    } catch (_) {
      return null;
    }
    return null;
  }

  function updateAuthUI() {
    roleBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.role === selectedRole);
    });
    authTabs.forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.mode === authMode);
    });

    const foundersCount = getFounderCount();
    const remaining = Math.max(0, MAX_FOUNDERS - foundersCount);

    if (selectedRole === "founder" && authMode === "signup") {
      founderQuotaBox.classList.remove("hidden");
      if (remaining === 0) {
        founderQuotaBox.classList.add("full");
        founderQuotaBox.textContent = `تم اكتمال الحد الأقصى لحسابات المؤسسين (${MAX_FOUNDERS} من ${MAX_FOUNDERS}). يمكنك التسجيل كطالب فقط.`;
        authSubmitBtn.disabled = true;
      } else {
        founderQuotaBox.classList.remove("full");
        founderQuotaBox.textContent = `حسابات المؤسسين المتاحة: ${remaining} من ${MAX_FOUNDERS}`;
        authSubmitBtn.disabled = false;
      }
    } else {
      founderQuotaBox.classList.add("hidden");
      authSubmitBtn.disabled = false;
    }

    authSubmitBtn.textContent = authMode === "login" ? "دخول إلى المنصة" : "إنشاء الحساب";
    authPassword.autocomplete = authMode === "login" ? "current-password" : "new-password";
    hideAlert(authAlert);
  }

  roleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedRole = btn.dataset.role;
      updateAuthUI();
    });
  });

  authTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      authMode = tab.dataset.mode;
      updateAuthUI();
    });
  });

  authForm.addEventListener("submit", (e) => {
    e.preventDefault();
    hideAlert(authAlert);

    const email = authEmail.value.trim().toLowerCase();
    const password = authPassword.value;

    if (!email || !email.includes("@")) {
      showAlert(authAlert, "يرجى إدخال بريد إلكتروني صحيح.");
      return;
    }
    if (password.length < 6) {
      showAlert(authAlert, "كلمة المرور يجب أن تكون 6 أحرف على الأقل.");
      return;
    }

    if (authMode === "signup") {
      if (selectedRole === "founder" && getFounderCount() >= MAX_FOUNDERS) {
        showAlert(authAlert, `لا يمكن إنشاء أكثر من ${MAX_FOUNDERS} حسابات للمؤسسين.`);
        updateAuthUI();
        return;
      }
      const exists = users.some((u) => u.email === email);
      if (exists) {
        showAlert(authAlert, "هذا البريد الإلكتروني مسجل بالفعل. قم بتسجيل الدخول.");
        return;
      }
      const newUser = { email, password, role: selectedRole };
      users.push(newUser);
      writeStore(STORAGE_KEYS.USERS, users);
      currentUser = { email: newUser.email, role: newUser.role };
      writeStore(STORAGE_KEYS.SESSION, currentUser);
      authForm.reset();
      enterApp();
      return;
    }

    // Login mode
    const found = users.find((u) => u.email === email && u.password === password);
    if (!found) {
      showAlert(authAlert, "البريد الإلكتروني أو كلمة المرور غير صحيحة.");
      return;
    }
    if (found.role !== selectedRole) {
      const actualLabel = found.role === "founder" ? "مؤسس / مسؤول" : "طالب";
      showAlert(authAlert, `هذا الحساب مسجل بصلاحية "${actualLabel}". اختر الخانة الصحيحة بالأعلى.`);
      return;
    }

    currentUser = { email: found.email, role: found.role };
    writeStore(STORAGE_KEYS.SESSION, currentUser);
    authForm.reset();
    enterApp();
  });

  logoutBtn.addEventListener("click", () => {
    currentUser = null;
    writeStore(STORAGE_KEYS.SESSION, null);
    appScreen.classList.add("hidden");
    authScreen.classList.remove("hidden");
    updateAuthUI();
  });

  function enterApp() {
    authScreen.classList.add("hidden");
    appScreen.classList.remove("hidden");

    const isFounder = currentUser && currentUser.role === "founder";
    userRoleBadge.textContent = isFounder ? "مؤسس / مسؤول" : "طالب";
    userEmailDisplay.textContent = currentUser.email;

    openAddSectionBtn.classList.toggle("hidden", !isFounder);
    adminSectionActions.classList.toggle("hidden", !isFounder);

    if (!sections.some((s) => s.id === activeSectionId) && sections.length > 0) {
      activeSectionId = sections[0].id;
    }

    renderSections();
    renderActiveSection();
  }

  function renderSections() {
    sectionTabs.innerHTML = "";
    sections.forEach((sec) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `section-tab ${sec.id === activeSectionId ? "active" : ""}`;
      btn.textContent = sec.name;
      btn.addEventListener("click", () => {
        activeSectionId = sec.id;
        activeFilter = "all";
        updateFilterButtons();
        renderSections();
        renderActiveSection();
      });
      sectionTabs.appendChild(btn);
    });
  }

  function updateFilterButtons() {
    filterBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === activeFilter);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      updateFilterButtons();
      renderActiveSection();
    });
  });

  const TYPE_LABELS = {
    explanation: "شرح وكود",
    youtube: "يوتيوب",
    video: "فيديو",
    book: "كتاب",
    image: "صورة"
  };

  function renderActiveSection() {
    const sec = sections.find((s) => s.id === activeSectionId);
    if (!sec) {
      activeSectionTitle.textContent = "لا توجد أقسام";
      activeSectionDesc.textContent = "";
      contentList.innerHTML = '<div class="empty-state">لا توجد أقسام متاحة حالياً.</div>';
      return;
    }

    activeSectionTitle.textContent = sec.name;
    activeSectionDesc.textContent = sec.description;

    const isFounder = currentUser && currentUser.role === "founder";
    const items = activeFilter === "all"
      ? sec.items
      : sec.items.filter((item) => item.type === activeFilter);

    if (items.length === 0) {
      contentList.innerHTML = '<div class="empty-state">لا يوجد محتوى في هذا التصنيف حالياً.</div>';
      return;
    }

    contentList.innerHTML = "";
    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "content-card";

      const deleteBtnHtml = isFounder
        ? `<button type="button" class="btn-danger" data-delete-id="${escapeHtml(item.id)}">حذف</button>`
        : "";

      let extraHtml = "";
      if (item.code) {
        extraHtml += `<pre class="code-block"><code>${escapeHtml(item.code)}</code></pre>`;
      }

      if (item.type === "youtube" && item.url) {
        const ytId = extractYouTubeId(item.url);
        if (ytId) {
          extraHtml += `
            <div class="video-embed">
              <iframe src="https://www.youtube-nocookie.com/embed/${escapeHtml(ytId)}" title="${escapeHtml(item.title)}" allowfullscreen loading="lazy"></iframe>
            </div>`;
        }
        extraHtml += `<a class="resource-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">فتح الفيديو على يوتيوب</a>`;
      } else if (item.type === "video" && item.url) {
        extraHtml += `<video class="native-video" controls src="${escapeHtml(item.url)}"></video>`;
      } else if (item.type === "book" && item.url) {
        extraHtml += `<a class="resource-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" download="${escapeHtml(item.fileName || "")}">فتح / تحميل الكتاب</a>`;
      } else if (item.type === "image" && item.url) {
        extraHtml += `<img class="card-image" src="${escapeHtml(item.url)}" alt="${escapeHtml(item.title)}" loading="lazy" />`;
      }

      card.innerHTML = `
        <div class="card-top">
          <div class="card-title-wrap">
            <span class="card-type">${escapeHtml(TYPE_LABELS[item.type] || item.type)}</span>
            <h3 class="card-title">${escapeHtml(item.title)}</h3>
          </div>
          ${deleteBtnHtml}
        </div>
        ${item.body ? `<p class="card-body">${escapeHtml(item.body)}</p>` : ""}
        ${extraHtml}
      `;

      if (isFounder) {
        const delBtn = card.querySelector("[data-delete-id]");
        if (delBtn) {
          delBtn.addEventListener("click", () => {
            sec.items = sec.items.filter((i) => i.id !== item.id);
            writeStore(STORAGE_KEYS.SECTIONS, sections);
            renderActiveSection();
          });
        }
      }

      contentList.appendChild(card);
    });
  }

  // Content Modal Logic (Founder Only)
  function updateContentModalFields() {
    const type = contentTypeSelect.value;
    groupCode.classList.toggle("hidden", type !== "explanation");
    groupUrl.classList.toggle("hidden", type === "explanation");
    groupFile.classList.toggle("hidden", !["video", "book", "image"].includes(type));

    if (type === "youtube") {
      contentUrlLabel.textContent = "رابط فيديو يوتيوب";
      contentUrlInput.placeholder = "https://www.youtube.com/watch?v=...";
    } else if (type === "video") {
      contentUrlLabel.textContent = "رابط الفيديو المباشر (أو ارفع ملفاً بالأسفل)";
      contentUrlInput.placeholder = "https://example.com/video.mp4";
      contentFileInput.accept = "video/*";
    } else if (type === "book") {
      contentUrlLabel.textContent = "رابط الكتاب أو PDF (أو ارفع ملفاً بالأسفل)";
      contentUrlInput.placeholder = "https://example.com/book.pdf";
      contentFileInput.accept = ".pdf,.epub,.txt,.doc,.docx";
    } else if (type === "image") {
      contentUrlLabel.textContent = "رابط الصورة (أو ارفع صورة بالأسفل)";
      contentUrlInput.placeholder = "https://example.com/diagram.png";
      contentFileInput.accept = "image/*";
    }
  }

  contentTypeSelect.addEventListener("change", updateContentModalFields);

  openAddContentBtn.addEventListener("click", () => {
    if (!currentUser || currentUser.role !== "founder") return;
    addContentForm.reset();
    hideAlert(contentModalAlert);
    updateContentModalFields();
    contentModal.classList.remove("hidden");
  });

  function closeContentModal() {
    contentModal.classList.add("hidden");
  }

  closeContentModalBtn.addEventListener("click", closeContentModal);
  cancelContentModalBtn.addEventListener("click", closeContentModal);

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("تعذر قراءة الملف"));
      reader.readAsDataURL(file);
    });
  }

  addContentForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentUser || currentUser.role !== "founder") return;
    hideAlert(contentModalAlert);

    const type = contentTypeSelect.value;
    const title = contentTitleInput.value.trim();
    const body = contentBodyInput.value.trim();
    const code = contentCodeInput.value.trim();
    let url = contentUrlInput.value.trim();
    let fileName = "";

    if (!title) {
      showAlert(contentModalAlert, "يرجى إدخال عنوان للمحتوى.");
      return;
    }

    const file = contentFileInput.files && contentFileInput.files[0];
    if (file && ["video", "book", "image"].includes(type)) {
      fileName = file.name;
      if (type === "image" || file.size <= 3 * 1024 * 1024) {
        try {
          url = await readFileAsDataUrl(file);
        } catch (_) {
          url = URL.createObjectURL(file);
        }
      } else {
        url = URL.createObjectURL(file);
      }
    }

        if (type !== "explanation" && !url) {
      showAlert(contentModalAlert, "يرجى إدخال رابط صحيح أو اختيار ملف.");
      return;
    }

    if (type === "youtube" && !extractYouTubeId(url)) {
      showAlert(contentModalAlert, "يرجى إدخال رابط يوتيوب صحيح (مثل youtube.com/watch?v=... أو youtu.be/...).");
      return;
    }

    const sec = sections.find((s) => s.id === activeSectionId);
    if (!sec) return;

    sec.items.unshift({
      id: `item-${Date.now()}`,
      type,
      title,
      body,
      code: type === "explanation" ? code : "",
      url: type === "explanation" ? "" : url,
      fileName
    });

    writeStore(STORAGE_KEYS.SECTIONS, sections);
    closeContentModal();
    renderActiveSection();
  });

  // Section Modal Logic (Founder Only)
  openAddSectionBtn.addEventListener("click", () => {
    if (!currentUser || currentUser.role !== "founder") return;
    addSectionForm.reset();
    hideAlert(sectionModalAlert);
    sectionModal.classList.remove("hidden");
  });

  function closeSectionModal() {
    sectionModal.classList.add("hidden");
  }

  closeSectionModalBtn.addEventListener("click", closeSectionModal);
  cancelSectionModalBtn.addEventListener("click", closeSectionModal);

  addSectionForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!currentUser || currentUser.role !== "founder") return;
    hideAlert(sectionModalAlert);

    const name = newSectionName.value.trim();
    const description = newSectionDesc.value.trim();
    if (!name) {
      showAlert(sectionModalAlert, "يرجى كتابة اسم القسم.");
      return;
    }

    const id = `sec-${Date.now()}`;
    sections.push({
      id,
      name,
      description: description || `محتوى وشروحات قسم ${name}`,
      items: []
    });
    activeSectionId = id;
    activeFilter = "all";
    writeStore(STORAGE_KEYS.SECTIONS, sections);
    closeSectionModal();
    updateFilterButtons();
    renderSections();
    renderActiveSection();
  });

  // Init
  if (currentUser) {
    enterApp();
  } else {
    updateAuthUI();
  }
})();