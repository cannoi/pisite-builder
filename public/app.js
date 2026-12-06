let sites = [];
let currentSiteId = null;
let previewMode = 'desktop';
let allTemplates = [];

async function openTemplateLibraryModal() {
  const modal = document.getElementById('templateLibraryModal');
  if (modal) {
    modal.style.display = 'flex';
    loadTemplateLibrary();
  }
}

function closeTemplateLibraryModal() {
  document.getElementById('templateLibraryModal').style.display = 'none';
}

async function loadTemplateLibrary() {
  try {
    const res = await fetch('/api/templates');
    const data = await res.json();
    if (data.ok && Array.isArray(data.templates)) {
      allTemplates = data.templates;
      renderTemplateGrid(allTemplates);
    }
  } catch (err) {
    console.error('Failed to load templates:', err);
  }
}

function renderTemplateGrid(templates) {
  const container = document.getElementById('templateGridContainer');
  if (!container) return;
  if (templates.length === 0) {
    container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: #64748b;">Không tìm thấy mẫu website phù hợp.</div>';
    return;
  }
  container.innerHTML = templates.map(t => `
    <div style="background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 8px; padding: 1.25rem; display: flex; flex-direction: column; gap: 0.75rem; box-shadow: 0 2px 4px rgba(0,0,0,0.02); transition: transform 0.2s, box-shadow 0.2s; cursor: pointer;" onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 6px 12px rgba(0,0,0,0.08)'" onmouseout="this.style.transform='none';this.style.boxShadow='0 2px 4px rgba(0,0,0,0.02)'" onclick="selectTemplate('${t.id}')">
      <div style="display:flex; justify-content:space-between; align-items:flex-start;">
        <h4 style="margin:0; font-size:1.05rem; color: #2563eb;">${escapeHtml(t.name)}</h4>
        <span style="font-size:0.7rem; background:#eff6ff; color:#2563eb; padding:0.15rem 0.5rem; border-radius:10px; font-weight:600;">${escapeHtml(t.category)}</span>
      </div>
      <p style="margin:0; font-size:0.85rem; color:#64748b; line-height:1.4; flex:1;">${escapeHtml(t.desc)}</p>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:0.5rem; border-top:1px solid #f1f5f9; pt:0.5rem;">
        <span style="font-size:0.75rem; color:#94a3b8;">Màu: <span style="display:inline-block; width:10px; height:10px; background:${escapeHtml(t.theme_color)}; border-radius:50%; vertical-align:middle;"></span></span>
        <button class="btn-primary" style="padding:0.3rem 0.75rem; font-size:0.8rem;">Chọn Mẫu</button>
      </div>
    </div>
  `).join('');
}

function filterTemplateLibrary() {
  const searchInput = document.getElementById('templateSearchInput');
  const categoryFilter = document.getElementById('templateCategoryFilter');
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const category = categoryFilter ? categoryFilter.value : 'all';
  
  const filtered = allTemplates.filter(t => {
    const matchCat = (category === 'all' || !category || t.category === category);
    const matchQuery = !query || (t.name && t.name.toLowerCase().includes(query)) || (t.desc && t.desc.toLowerCase().includes(query)) || (t.category && t.category.toLowerCase().includes(query)) || (t.title && t.title.toLowerCase().includes(query));
    return matchCat && matchQuery;
  });
  renderTemplateGrid(filtered);
}

function selectTemplate(templateId) {
  const t = allTemplates.find(x => x.id === templateId);
  if (!t) return;
  
  // Update current form data with template defaults
  if (document.getElementById('siteTitle')) document.getElementById('siteTitle').value = t.title;
  if (document.getElementById('siteSubtitle')) document.getElementById('siteSubtitle').value = t.subtitle;
  if (document.getElementById('siteAbout')) document.getElementById('siteAbout').value = t.about;
  if (document.getElementById('siteEmail')) document.getElementById('siteEmail').value = t.contact_email;
  if (document.getElementById('siteColor')) {
    document.getElementById('siteColor').value = t.theme_color;
    document.getElementById('colorCode').textContent = t.theme_color;
  }
  if (document.getElementById('siteTemplate')) {
    document.getElementById('siteTemplate').value = t.id;
  }
  
  try {
    if (t.services_json) {
      let services = JSON.parse(t.services_json);
      renderServices(services);
    }
  } catch(e) {}
  
  closeTemplateLibraryModal();
  updatePreviewLive();
  showToast(`Đã áp dụng mẫu "${t.name}" thành công!`, 'success');
}

function toggleDarkMode() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  if (newTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.body.classList.add('dark');
    localStorage.setItem('pisite_theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
    document.body.classList.remove('dark');
    localStorage.setItem('pisite_theme', 'light');
  }
  updatePreviewLive();
}

document.addEventListener('DOMContentLoaded', () => {
  loadSites();
  loadAiSettings();
  
  const inputs = ['siteTitle', 'siteSubtitle', 'siteAbout', 'siteEmail', 'siteColor'];
  inputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => {
        updatePreviewLive();
      });
    }
  });
  
  document.getElementById('siteColor').addEventListener('input', (e) => {
    document.getElementById('colorCode').textContent = e.target.value;
  });
});

async function loadSites() {
  try {
    const res = await fetch('/api/sites');
    sites = await res.json();
    renderSitesList();
    if (sites.length > 0 && !currentSiteId) {
      selectSite(sites[0].id);
    } else if (sites.length === 0) {
      createNewSite();
    }
  } catch (err) {
    console.error('Failed to load sites:', err);
  }
}

function showToast(message, type = 'success') {
  let toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toastContainer';
    toastContainer.style.cssText = 'position: fixed; bottom: 20px; right: 20px; z-index: 9999; display: flex; flex-direction: column; gap: 10px;';
    document.body.appendChild(toastContainer);
  }
  const toast = document.createElement('div');
  toast.style.cssText = `background: ${type === 'success' ? '#10b981' : '#ef4444'}; color: #fff; padding: 10px 16px; border-radius: 8px; font-size: 0.875rem; box-shadow: 0 4px 12px rgba(0,0,0,0.15); transition: opacity 0.3s ease; opacity: 0;`;
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.style.opacity = '1', 10);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function renderSitesList() {
  const container = document.getElementById('sitesList');
  container.innerHTML = sites.map(s => `
    <div class="site-item ${s.id === currentSiteId ? 'active' : ''}" onclick="selectSite(${s.id})">
      <div class="site-item-title">${escapeHtml(s.title)}</div>
      <div class="site-item-date">Cập nhật: ${new Date(s.updated_at).toLocaleDateString('vi-VN')}</div>
    </div>
  `).join('');
}

async function selectSite(id) {
  currentSiteId = id;
  renderSitesList();
  try {
    const res = await fetch(`/api/sites/${id}`);
    const site = await res.json();
    
    document.getElementById('editorHeaderTitle').textContent = `Đang chỉnh sửa: ${site.title}`;
    document.getElementById('siteTitle').value = site.title || '';
    document.getElementById('siteSubtitle').value = site.subtitle || '';
    document.getElementById('siteAbout').value = site.about || '';
    document.getElementById('siteEmail').value = site.contact_email || '';
    document.getElementById('siteColor').value = site.theme_color || '#2563eb';
    document.getElementById('colorCode').textContent = site.theme_color || '#2563eb';
    if (document.getElementById('siteTemplate')) {
      document.getElementById('siteTemplate').value = site.template_id || 'saas';
    }
    
    let services = [];
    try {
      services = JSON.parse(site.services_json || '[]');
    } catch(e) {}
    renderServices(services);
    
    document.getElementById('editorPane').style.display = 'block';
    document.getElementById('btnSave').style.display = 'inline-block';
    document.getElementById('btnExport').style.display = 'inline-block';
    
    updatePreviewLive();
  } catch(err) {
    console.error('Failed to fetch site details:', err);
  }
}

async function createNewSite() {
  const newSiteData = {
    title: "Trang Dịch Vụ Mới",
    subtitle: "Giải pháp chuyên nghiệp cho khách hàng",
    about: "Chúng tôi mang lại giá trị thực thông qua các dịch vụ hàng đầu.",
    services_json: JSON.stringify([
      { name: "Dịch vụ 1", desc: "Mô tả chi tiết dịch vụ 1." },
      { name: "Dịch vụ 2", desc: "Mô tả chi tiết dịch vụ 2." }
    ]),
    contact_email: "lienhe@domain.vn",
    theme_color: "#2563eb"
  };
  
  try {
    const res = await fetch('/api/sites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSiteData)
    });
    const data = await res.json();
    if (data.id) {
      await loadSites();
      selectSite(data.id);
    }
  } catch (err) {
    console.error('Failed to create site:', err);
  }
}

function loadAiSettings() {
  try {
    const settings = JSON.parse(localStorage.getItem('pisite_ai_settings') || '{}');
    if (settings.provider) document.getElementById('aiSettingProvider').value = settings.provider;
    if (settings.apiKey) document.getElementById('aiSettingApiKey').value = settings.apiKey;
    if (settings.model) document.getElementById('aiSettingModel').value = settings.model;
    if (settings.baseUrl) document.getElementById('aiSettingBaseUrl').value = settings.baseUrl;
    onProviderChange();
    updateAiBadge(settings.provider || 'offline');
  } catch(e) {}
}

function saveAiSettings() {
  const settings = {
    provider: document.getElementById('aiSettingProvider').value,
    apiKey: document.getElementById('aiSettingApiKey').value,
    model: document.getElementById('aiSettingModel').value,
    baseUrl: document.getElementById('aiSettingBaseUrl').value
  };
  localStorage.setItem('pisite_ai_settings', JSON.stringify(settings));
  updateAiBadge(settings.provider);
  closeAiSettingsModal();
  alert('✨ Đã lưu cấu hình AI thành công!');
}

function onProviderChange() {
  const provider = document.getElementById('aiSettingProvider').value;
  const groupApiKey = document.getElementById('groupApiKey');
  const groupModel = document.getElementById('groupModel');
  const groupBaseUrl = document.getElementById('groupBaseUrl');
  if (provider === 'offline') {
    groupApiKey.style.display = 'none';
    groupModel.style.display = 'none';
    groupBaseUrl.style.display = 'none';
  } else {
    groupApiKey.style.display = 'block';
    groupModel.style.display = 'block';
    groupBaseUrl.style.display = 'block';
  }
}

function updateAiBadge(provider) {
  const badge = document.getElementById('aiModalProviderBadge');
  if (badge) {
    badge.textContent = `AI: ${provider.toUpperCase()}`;
  }
}

function openAiSettingsModal() {
  document.getElementById('aiSettingsModal').style.display = 'flex';
}

function closeAiSettingsModal() {
  document.getElementById('aiSettingsModal').style.display = 'none';
  document.getElementById('aiTestResult').style.display = 'none';
}

async function loadAiModels() {
  const provider = document.getElementById('aiSettingProvider').value;
  const apiKey = document.getElementById('aiSettingApiKey').value;
  const baseUrl = document.getElementById('aiSettingBaseUrl').value;
  const modelInput = document.getElementById('aiSettingModel');
  const suggestions = document.getElementById('aiModelSuggestions');

  const resDiv = document.getElementById('aiTestResult');
  resDiv.style.display = 'block';
  resDiv.style.background = '#eff6ff';
  resDiv.style.color = '#1e40af';
  resDiv.textContent = 'Đang tải danh sách model...';

  try {
    const response = await fetch('/api/ai/models', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider, apiKey, baseUrl })
    });
    const data = await response.json();
    if (data.ok && Array.isArray(data.models)) {
      suggestions.innerHTML = '';
      data.models.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m;
        suggestions.appendChild(opt);
      });
      if (!modelInput.value && data.models.length > 0) {
        modelInput.value = data.models[0];
      }
      resDiv.style.background = '#dcfce7';
      resDiv.style.color = '#166534';
      resDiv.textContent = `✅ Đã tải thành công ${data.models.length} model!`;
    } else {
      resDiv.style.background = '#fee2e2';
      resDiv.style.color = '#991b1b';
      resDiv.textContent = '❌ Không thể tải danh sách model.';
    }
  } catch (err) {
    resDiv.style.background = '#fee2e2';
    resDiv.style.color = '#991b1b';
    resDiv.textContent = '❌ Lỗi mạng khi tải model: ' + err.message;
  }
}

async function testAiProviderConnection() {
  const provider = document.getElementById('aiSettingProvider').value;
  const apiKey = document.getElementById('aiSettingApiKey').value;
  const model = document.getElementById('aiSettingModel').value;
  const baseUrl = document.getElementById('aiSettingBaseUrl').value;
  
  const resDiv = document.getElementById('aiTestResult');
  resDiv.style.display = 'block';
  resDiv.style.background = '#eff6ff';
  resDiv.style.color = '#1e40af';
  resDiv.textContent = 'Đang kiểm tra kết nối...';

  try {
    const response = await fetch('/api/ai/test-provider', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider, apiKey, model, baseUrl })
    });
    const data = await response.json();
    if (data.ok) {
      resDiv.style.background = '#dcfce7';
      resDiv.style.color = '#166534';
      resDiv.textContent = '✅ Kết nối thành công! ' + (data.message || '');
    } else {
      resDiv.style.background = '#fee2e2';
      resDiv.style.color = '#991b1b';
      resDiv.textContent = '❌ Lỗi kết nối: ' + (data.error || 'Không xác định');
    }
  } catch (err) {
    resDiv.style.background = '#fee2e2';
    resDiv.style.color = '#991b1b';
    resDiv.textContent = '❌ Lỗi mạng: ' + err.message;
  }
}

function openAiModal() {
  document.getElementById('aiModal').style.display = 'flex';
  document.getElementById('aiPromptInput').focus();
}

function closeAiModal() {
  document.getElementById('aiModal').style.display = 'none';
  document.getElementById('aiPromptInput').value = '';
}

async function generateSiteWithAI() {
  const promptText = document.getElementById('aiPromptInput').value.trim();
  const templateId = document.getElementById('aiModalTemplateSelect').value;
  if (!promptText) {
    alert('Vui lòng nhập mô tả ý tưởng website.');
    return;
  }

  const btn = document.getElementById('btnSubmitAi');
  const originalText = btn.textContent;
  btn.textContent = 'Đang tạo bằng AI...';
  btn.disabled = true;

  let aiSettings = {};
  try {
    aiSettings = JSON.parse(localStorage.getItem('pisite_ai_settings') || '{}');
  } catch(e) {}

  try {
    const aiRes = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: promptText,
        template_id: templateId,
        provider: aiSettings.provider,
        apiKey: aiSettings.apiKey,
        model: aiSettings.model,
        baseUrl: aiSettings.baseUrl
      })
    });
    const aiData = await aiRes.json();
    
    if (!aiRes.ok) {
      throw new Error(aiData.error || 'Lỗi khi gọi AI');
    }

    const newSiteData = {
      title: aiData.title || promptText,
      subtitle: aiData.subtitle || 'Giải pháp chuyên nghiệp từ AI',
      about: aiData.about || 'Được tạo tự động thông qua trợ lý trí tuệ nhân tạo.',
      services_json: aiData.services_json || JSON.stringify([{ name: 'Dịch vụ AI', desc: 'Mô tả dịch vụ do AI tạo.' }]),
      contact_email: aiData.contact_email || 'lienhe@domain.vn',
      theme_color: aiData.theme_color || '#2563eb',
      template_id: aiData.template_id || templateId || 'saas'
    };

    const res = await fetch('/api/sites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSiteData)
    });
    const data = await res.json();
    
    if (data.id) {
      closeAiModal();
      await loadSites();
      selectSite(data.id);
      alert('✨ Đã tạo website thành công bằng AI!');
    } else {
      alert('Không thể lưu dự án mới.');
    }
  } catch (err) {
    console.error('AI generation error:', err);
    alert('Lỗi: ' + (err.message || 'Không thể tạo website bằng AI'));
  } finally {
    btn.textContent = originalText;
    btn.disabled = false;
  }
}

function renderServices(services) {
  const container = document.getElementById('servicesContainer');
  container.innerHTML = services.map((s, idx) => `
    <div class="service-row-item" data-index="${idx}">
      <button class="service-row-delete" onclick="removeServiceRow(${idx})">✕ Xóa</button>
      <input type="text" class="service-name" value="${escapeHtml(s.name)}" placeholder="Tên dịch vụ" oninput="updatePreviewLive()">
      <input type="text" class="service-desc" value="${escapeHtml(s.desc)}" placeholder="Mô tả dịch vụ" oninput="updatePreviewLive()">
    </div>
  `).join('');
}

function addServiceRow() {
  const container = document.getElementById('servicesContainer');
  const items = container.querySelectorAll('.service-row-item');
  const services = getServicesFromDOM();
  services.push({ name: "Dịch vụ mới", desc: "Mô tả dịch vụ mới." });
  renderServices(services);
  updatePreviewLive();
}

function removeServiceRow(idx) {
  const services = getServicesFromDOM();
  services.splice(idx, 1);
  renderServices(services);
  updatePreviewLive();
}

function getServicesFromDOM() {
  const items = document.querySelectorAll('.service-row-item');
  const services = [];
  items.forEach(item => {
    const name = item.querySelector('.service-name').value;
    const desc = item.querySelector('.service-desc').value;
    services.push({ name, desc });
  });
  return services;
}

function getFormData() {
  const templateEl = document.getElementById('siteTemplate');
  return {
    title: document.getElementById('siteTitle').value,
    subtitle: document.getElementById('siteSubtitle').value,
    about: document.getElementById('siteAbout').value,
    services_json: JSON.stringify(getServicesFromDOM()),
    contact_email: document.getElementById('siteEmail').value,
    theme_color: document.getElementById('siteColor').value,
    template_id: templateEl ? templateEl.value : 'saas'
  };
}

async function saveCurrentSite() {
  if (!currentSiteId) return;
  const data = getFormData();
  try {
    const res = await fetch(`/api/sites/${currentSiteId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (res.ok) {
      document.getElementById('editorHeaderTitle').textContent = `Đang chỉnh sửa: ${data.title}`;
      loadSites();
      alert('Đã lưu thay đổi thành công!');
    } else {
      alert('Lỗi khi lưu.');
    }
  } catch (err) {
    console.error('Save error:', err);
  }
}

function exportCurrentSite() {
  if (!currentSiteId) return;
  window.location.href = `/api/sites/${currentSiteId}/export`;
}

function setPreviewMode(mode) {
  previewMode = mode;
  const wrapper = document.getElementById('previewWrapper');
  wrapper.className = `preview-wrapper ${mode}`;
  document.getElementById('btnDesktop').style.background = mode === 'desktop' ? '#e2e8f0' : 'white';
  document.getElementById('btnMobile').style.background = mode === 'mobile' ? '#e2e8f0' : 'white';
}

function updatePreviewLive() {
  const data = getFormData();
  const services = getServicesFromDOM();
  const tid = data.template_id || 'saas';

  let html = '';

  if (tid === 'saas') {
    const servicesHtml = services.map(s => `
      <div style="background: white; padding: 2rem; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);">
        <div style="width: 48px; height: 48px; background: ${data.theme_color}15; color: ${data.theme_color}; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 1.25rem; margin-bottom: 1.25rem;">⚡</div>
        <h3 style="margin: 0 0 0.75rem 0; font-size: 1.25rem; color: #0f172a;">${escapeHtml(s.name)}</h3>
        <p style="margin: 0; color: #475569; font-size: 0.95rem;">${escapeHtml(s.desc)}</p>
      </div>
    `).join('');

    html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(data.title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 0; color: #0f172a; line-height: 1.6; background: #f8fafc; }
    .hero { background: linear-gradient(135deg, ${data.theme_color} 0%, #1e293b 100%); color: white; padding: 5rem 2rem; text-align: center; }
    .hero .badge { display: inline-block; background: rgba(255,255,255,0.15); padding: 0.35rem 1rem; border-radius: 20px; font-size: 0.85rem; font-weight: 600; margin-bottom: 1.5rem; backdrop-filter: blur(4px); }
    .hero h1 { margin: 0 0 1rem 0; font-size: 3rem; font-weight: 800; letter-spacing: -0.025em; }
    .hero p { margin: 0 auto; font-size: 1.25rem; opacity: 0.9; max-width: 700px; }
    .container { max-width: 1100px; margin: 0 auto; padding: 5rem 2rem; }
    .about-card { background: white; padding: 3rem; border-radius: 16px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); margin-bottom: 4rem; text-align: center; }
    .about-card h2 { color: ${data.theme_color}; margin-top: 0; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; }
    footer { background: #0f172a; color: white; text-align: center; padding: 4rem 2rem; margin-top: 5rem; }
  </style>
</head>
<body>
  <div class="hero">
    <div class="badge">🚀 Nền Tảng Công Nghệ Hiện Đại</div>
    <h1>${escapeHtml(data.title)}</h1>
    <p>${escapeHtml(data.subtitle)}</p>
  </div>
  <main class="container">
    <div class="about-card">
      <h2>Về Chúng Tôi</h2>
      <p style="font-size: 1.1rem; color: #334155; line-height: 1.8; max-width: 800px; margin: 0 auto;">${escapeHtml(data.about)}</p>
    </div>
    <section>
      <h2 style="text-align: center; margin-bottom: 3rem; font-size: 2rem; color: #0f172a;">Tính Năng Nổi Bật</h2>
      <div class="grid">${servicesHtml}</div>
    </section>
  </main>
  <footer>
    <h3 style="margin-top: 0; font-size: 1.5rem;">Sẵn sàng trải nghiệm?</h3>
    <p style="margin: 1rem 0 2rem 0; color: #94a3b8;">Liên hệ ngay với chúng tôi qua email: <a href="mailto:${escapeHtml(data.contact_email)}" style="color: #38bdf8; text-decoration: none; font-weight: 600;">${escapeHtml(data.contact_email)}</a></p>
    <p style="margin: 0; font-size: 0.875rem; opacity: 0.6;">&copy; ${new Date().getFullYear()} ${escapeHtml(data.title)}. All rights reserved.</p>
  </footer>
</body>
</html>`;
  } else if (tid === 'portfolio') {
    const servicesHtml = services.map(s => `
      <div style="border-bottom: 1px solid #e2e8f0; padding-bottom: 2rem; margin-bottom: 2rem;">
        <h3 style="margin: 0 0 0.5rem 0; font-size: 1.5rem; color: #18181b;">${escapeHtml(s.name)}</h3>
        <p style="margin: 0; color: #71717a; font-size: 1.05rem; line-height: 1.7;">${escapeHtml(s.desc)}</p>
      </div>
    `).join('');

    html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(data.title)}</title>
  <style>
    body { font-family: Georgia, serif; margin: 0; padding: 0; color: #27272a; background: #fafafa; line-height: 1.7; }
    header { padding: 6rem 2rem 4rem 2rem; max-width: 900px; margin: 0 auto; }
    header h1 { font-size: 3.5rem; margin: 0 0 1rem 0; font-weight: normal; color: #18181b; }
    header p { font-size: 1.35rem; color: #52525b; font-style: italic; margin: 0;
    .container { max-width: 900px; margin: 0 auto; padding: 0 2rem 6rem 2rem; }
    .about { font-size: 1.2rem; color: #3f3f46; margin-bottom: 5rem; border-left: 3px solid ${data.theme_color}; padding-left: 1.5rem; }
    footer { max-width: 900px; margin: 0 auto; padding: 3rem 2rem; border-top: 1px solid #e2e8f0; font-family: system-ui, sans-serif; font-size: 0.9rem; color: #71717a; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(data.title)}</h1>
    <p>${escapeHtml(data.subtitle)}</p>
  </header>
  <main class="container">
    <div class="about">
      <p style="margin:0;">${escapeHtml(data.about)}</p>
    </div>
    <section>
      <h2 style="font-family: system-ui, sans-serif; font-size: 1.1rem; text-transform: uppercase; letter-spacing: 0.1em; color: ${data.theme_color}; margin-bottom: 3rem;">Dự án & Tác phẩm</h2>
      <div>${servicesHtml}</div>
    </section>
  </main>
  <footer>
    <div>&copy; ${new Date().getFullYear()} ${escapeHtml(data.title)}</div>
    <div>Liên hệ: <a href="mailto:${escapeHtml(data.contact_email)}" style="color: ${data.theme_color}; text-decoration: none;">${escapeHtml(data.contact_email)}</a></div>
  </footer>
</body>
</html>`;
  } else if (tid === 'corporate') {
    const servicesHtml = services.map(s => `
      <div style="background: #f8fafc; padding: 2rem; border-left: 4px solid ${data.theme_color}; border-radius: 0 8px 8px 0;">
        <h3 style="margin: 0 0 0.75rem 0; color: #1e293b; font-size: 1.25rem;">${escapeHtml(s.name)}</h3>
        <p style="margin: 0; color: #475569; font-size: 0.95rem;">${escapeHtml(s.desc)}</p>
      </div>
    `).join('');

    html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(data.title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 0; color: #1e293b; line-height: 1.6; }
    .top-bar { background: #0f172a; color: #94a3b8; padding: 0.5rem 2rem; font-size: 0.85rem; display: flex; justify-content: flex-end; gap: 2rem; }
    header { background: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 3rem 2rem; text-align: center; }
    header h1 { margin: 0 0 0.75rem 0; font-size: 2.75rem; color: #0f172a; }
    header p { margin: 0; font-size: 1.2rem; color: #64748b; }
    .container { max-width: 1000px; margin: 0 auto; padding: 4rem 2rem; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; background: ${data.theme_color}; color: white; padding: 3rem; border-radius: 12px; text-align: center; margin-bottom: 4rem; }
    .stats h3 { font-size: 2.5rem; margin: 0 0 0.5rem 0; }
    .stats p { margin: 0; opacity: 0.9; font-size: 0.95rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; }
    footer { background: #0f172a; color: white; padding: 3rem 2rem; text-align: center; margin-top: 4rem; }
  </style>
</head>
<body>
  <div class="top-bar"><span>📧 ${escapeHtml(data.contact_email)}</span><span>🛡️ Đảm bảo uy tín & chất lượng</span></div>
  <header>
    <h1>${escapeHtml(data.title)}</h1>
    <p>${escapeHtml(data.subtitle)}</p>
  </header>
  <main class="container">
    <div class="stats">
      <div><h3>100%</h3><p>Cam kết chất lượng</p></div>
      <div><h3>24/7</h3><p>Hỗ trợ chuyên nghiệp</p></div>
      <div><h3>5+</h3><p>Năm kinh nghiệm</p></div>
    </div>
    <div style="margin-bottom: 4rem; text-align: center; background: #f8fafc; padding: 3rem; border-radius: 12px;">
      <h2 style="color: ${data.theme_color}; margin-top: 0;">Về Doanh Nghiệp</h2>
      <p style="font-size: 1.1rem; color: #334155; max-width: 800px; margin: 0 auto; line-height: 1.8;">${escapeHtml(data.about)}</p>
    </div>
    <section>
      <h2 style="text-align: center; margin-bottom: 2.5rem; color: #0f172a;">Dịch Vụ Doanh Nghiệp</h2>
      <div class="grid">${servicesHtml}</div>
    </section>
  </main>
  <footer>
    <h3 style="margin-top: 0;">${escapeHtml(data.title)}</h3>
    <p style="color: #94a3b8;">Email liên hệ: <a href="mailto:${escapeHtml(data.contact_email)}" style="color: #38bdf8; text-decoration: none;">${escapeHtml(data.contact_email)}</a></p>
    <p style="margin-top: 2rem; font-size: 0.85rem; opacity: 0.6;">&copy; ${new Date().getFullYear()} ${escapeHtml(data.title)}. All rights reserved.</p>
  </footer>
</body>
</html>`;
  } else {
    // restaurant
    const servicesHtml = services.map(s => `
      <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05); border: 1px solid #f1f5f9; padding: 2rem;">
        <h3 style="margin: 0 0 0.5rem 0; color: #1e293b; font-size: 1.25rem;">${escapeHtml(s.name)}</h3>
        <p style="margin: 0; color: #64748b; font-size: 0.95rem; line-height: 1.6;">${escapeHtml(s.desc)}</p>
      </div>
    `).join('');

    html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(data.title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 0; color: #1e293b; background: #fffbeb; line-height: 1.6; }
    header { background: linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80') center/cover; color: white; padding: 7rem 2rem; text-align: center; }
    header h1 { margin: 0 0 1rem 0; font-size: 3.5rem; font-weight: 800; text-shadow: 0 2px 4px rgba(0,0,0,0.3); }
    header p { margin: 0; font-size: 1.35rem; text-shadow: 0 1px 2px rgba(0,0,0,0.3); }
    .container { max-width: 1000px; margin: 0 auto; padding: 4rem 2rem; }
    .about { background: white; padding: 3rem; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); text-align: center; margin-bottom: 4rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; }
    .cta { background: ${data.theme_color}; color: white; padding: 4rem 2rem; text-align: center; border-radius: 16px; margin-top: 4rem; }
    footer { background: #1e293b; color: white; text-align: center; padding: 3rem 2rem; margin-top: 4rem; }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(data.title)}</h1>
    <p>${escapeHtml(data.subtitle)}</p>
  </header>
  <main class="container">
    <div class="about">
      <h2 style="color: ${data.theme_color}; margin-top: 0;">Không Gian & Hương Vị</h2>
      <p style="font-size: 1.1rem; color: #334155; line-height: 1.8; max-width: 800px; margin: 0 auto;">${escapeHtml(data.about)}</p>
    </div>
    <section>
      <h2 style="text-align: center; margin-bottom: 3rem; font-size: 2rem; color: #1e293b;">Thực Đơn & Dịch Vụ</h2>
      <div class="grid">${servicesHtml}</div>
    </section>
    <div class="cta">
      <h2 style="margin-top: 0; font-size: 2rem;">Đặt Bàn & Liên Hệ Ngay</h2>
      <p style="font-size: 1.1rem; margin-bottom: 2rem; opacity: 0.9;">Trải nghiệm dịch vụ tuyệt vời cùng chúng tôi.</p>
      <a href="mailto:${escapeHtml(data.contact_email)}" style="background: white; color: ${data.theme_color}; padding: 0.85rem 2rem; border-radius: 8px; font-weight: bold; text-decoration: none; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">Gửi Email Đặt Chỗ</a>
    </div>
  </main>
  <footer>
    <p>Email: <a href="mailto:${escapeHtml(data.contact_email)}" style="color: #fde047; text-decoration: none;">${escapeHtml(data.contact_email)}</a></p>
    <p style="margin-top: 1.5rem; font-size: 0.85rem; opacity: 0.6;">&copy; ${new Date().getFullYear()} ${escapeHtml(data.title)}. All rights reserved.</p>
  </footer>
</body>
</html>`;
  }

  const iframe = document.getElementById('previewFrame');
  const doc = iframe.contentDocument || iframe.contentWindow.document;
  doc.open();
  doc.write(html);
  doc.close();
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>'"\/]/g, function (s) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;',
      '/': '&#x2F;'
    }[s];
  });
}
