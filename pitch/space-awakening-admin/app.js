const STORAGE_KEY = "yonghu-space-resources-v1"
const STATUS_LABELS = {
  draft: "采集中",
  review: "待审核",
  published: "已发布",
  offline: "已下架"
}

const seedResources = [
  {
    id: "YH-CY-001",
    name: "彩一村闲置厂房",
    village: "彩一村",
    type: "闲置厂房",
    area: "约5000㎡",
    location: "彩一村文新、新丰村民小组",
    ownership: "已有工业用地资料，具体权属与可使用范围待产权方最终确认",
    road: "村道可达，承载能力待现场复核",
    waterPower: "待核验",
    parking: "待规划",
    fireSafety: "需完成消防条件评估",
    photos: "../yonghu-miniprogram/assets/scenic/villages/caiyi.jpg",
    blockers: "完成建筑安全评估\n确认水电容量\n明确租期和租金条件\n完成消防用途研判",
    positioning: "五村联动的乡村产业工坊与农产品加工展销节点",
    highlights: "空间体量较大，适合分区和分期运营\n可与彩一驿站、客家围屋和家庭农场联动\n适合轻加工、手作工坊、研学和展销复合业态",
    recommendedFormats: "农产品加工与展销\n青年主理人工坊\n亲子研学基地\n乡村直播电商",
    cooperationModes: "整体租赁\n分区租赁\n联合运营",
    investmentLevel: "中等投入，建议分区试运营",
    tags: "工坊集群、农品展销、研学基地",
    marketingTitle: "彩一村5000㎡闲置厂房：寻找乡村产业工坊主理人",
    marketingSummary: "大体量空间适合分区试营，可承接农产品展销、研学和青年工坊，当前正进行权属及基础条件复核。",
    level: "B",
    publishStatus: "review",
    collector: "",
    reviewer: "",
    ownershipChecked: false,
    publicInfoChecked: false,
    riskChecked: true,
    reviewNotes: "需补水电、消防和正式合作条件。",
    verification: "样板资源·合作条件以现场核验和正式协议为准",
    updatedAt: "2026-06-21"
  },
  {
    id: "YH-DL-001",
    name: "吊沥村委前场地",
    village: "吊沥村",
    type: "公共场地",
    area: "约3000㎡",
    location: "吊沥村村委会门前",
    ownership: "村集体相关场地，具体使用边界和地类需再次核验",
    road: "861乡道可达",
    waterPower: "活动用水用电待确认",
    parking: "需制定活动日临时停车方案",
    fireSafety: "临时活动按单次报备要求执行",
    photos: "../yonghu-miniprogram/assets/scenic/villages/diaoli.jpg",
    blockers: "确认可使用边界\n落实临时停车\n形成活动报备清单",
    positioning: "吊沥慈姑产业的节庆展示、周末市集和农产品发布场",
    highlights: "毗邻村委会，组织协调条件较好\n可承接慈姑节、丰收市集和亲子农事活动\n可作为吊沥农产品进入五村旅游线路的首发节点",
    recommendedFormats: "周末农夫市集\n慈姑主题节庆\n亲子农事课堂\n乡村团建",
    cooperationModes: "活动联营\n季度运营\n品牌共建",
    investmentLevel: "轻投入，适合7—14天快闪验证",
    tags: "慈姑市集、节庆活动、农产品展销",
    marketingTitle: "吊沥慈姑产业快闪场：招募市集与节庆运营伙伴",
    marketingSummary: "依托吊沥慈姑产业和村委前场地，以轻量市集、农事课堂和节庆快闪先行测试。",
    level: "B",
    publishStatus: "published",
    collector: "样板数据",
    reviewer: "样板数据",
    ownershipChecked: false,
    publicInfoChecked: true,
    riskChecked: true,
    reviewNotes: "仅以限制性说明方式公开。",
    verification: "样板资源·合作条件以现场核验和正式协议为准",
    updatedAt: "2026-06-21"
  }
]

let resources = loadResources()
let editingId = null

const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const form = $("#resourceForm")
const editor = $("#editor")

function loadResources() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || seedResources
  } catch {
    return seedResources
  }
}

function saveResources() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(resources))
  render()
}

function splitLines(value = "") {
  return value.split(/\n|、|，|,/).map(item => item.trim()).filter(Boolean)
}

function statusClass(status) {
  return status === "published" ? "published" : status === "review" ? "review" : status
}

function renderStats() {
  const stats = [
    ["资源总数", resources.length],
    ["采集中", resources.filter(r => r.publishStatus === "draft").length],
    ["待审核", resources.filter(r => r.publishStatus === "review").length],
    ["已发布", resources.filter(r => r.publishStatus === "published").length],
    ["A类成熟资源", resources.filter(r => r.level === "A").length]
  ]
  $("#stats").innerHTML = stats.map(([label, value]) =>
    `<article class="stat"><span>${label}</span><b>${value}</b></article>`
  ).join("")
}

function renderCards() {
  const village = $("#villageFilter").value
  const status = $("#statusFilter").value
  const query = $("#searchInput").value.trim().toLowerCase()
  const filtered = resources.filter(resource => {
    const haystack = [
      resource.id, resource.name, resource.village, resource.type,
      resource.positioning, resource.recommendedFormats
    ].join(" ").toLowerCase()
    return (!village || resource.village === village)
      && (!status || resource.publishStatus === status)
      && (!query || haystack.includes(query))
  })

  if (!filtered.length) {
    $("#resourceGrid").innerHTML = $("#emptyTemplate").innerHTML
    return
  }

  $("#resourceGrid").innerHTML = filtered.map(resource => {
    const cover = splitLines(resource.photos)[0] || ""
    const tags = splitLines(resource.tags).slice(0, 3)
    return `
      <article class="resource-card">
        <div class="resource-cover">
          ${cover ? `<img src="${escapeHtml(cover)}" alt="">` : ""}
          <span class="resource-id">${escapeHtml(resource.id)}</span>
          <span class="status ${statusClass(resource.publishStatus)}">${STATUS_LABELS[resource.publishStatus] || "未设置"}</span>
        </div>
        <div class="resource-body">
          <div class="card-head">
            <h3>${escapeHtml(resource.name)}</h3>
            <span class="level">${resource.level || "C"}类</span>
          </div>
          <p class="resource-meta">${escapeHtml(resource.village)} · ${escapeHtml(resource.type)} · ${escapeHtml(resource.area || "面积待核验")}</p>
          <p class="resource-summary">${escapeHtml(resource.positioning || "尚未生成商业定位")}</p>
          <div class="mini-tags">${tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
          <div class="card-actions">
            <span>更新：${escapeHtml(resource.updatedAt || "-")}</span>
            <button data-edit="${escapeHtml(resource.id)}">打开档案</button>
          </div>
        </div>
      </article>
    `
  }).join("")
}

function render() {
  renderStats()
  renderCards()
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function setField(name, value) {
  const field = form.elements[name]
  if (!field) return
  if (field.type === "checkbox") field.checked = Boolean(value)
  else field.value = value ?? ""
}

function getField(name) {
  const field = form.elements[name]
  return field.type === "checkbox" ? field.checked : field.value.trim()
}

function showPanel(name) {
  $$(".form-tabs button").forEach(button => button.classList.toggle("active", button.dataset.tab === name))
  $$(".form-panel").forEach(panel => panel.classList.toggle("active", panel.dataset.panel === name))
}

function openEditor(id = null) {
  editingId = id
  form.reset()
  const resource = resources.find(item => item.id === id)
  $("#editorTitle").textContent = resource ? `编辑 · ${resource.name}` : "新增空间资源"
  $("#deleteBtn").style.visibility = resource ? "visible" : "hidden"
  if (resource) {
    Object.entries(resource).forEach(([key, value]) => setField(key, value))
  } else {
    setField("level", "C")
    setField("publishStatus", "draft")
    setField("verification", "合作条件以现场核验和正式协议为准")
  }
  showPanel("collection")
  validatePublish(false)
  editor.showModal()
}

function formToResource(forceDraft = false) {
  const names = [
    "id", "name", "village", "type", "area", "location", "ownership",
    "road", "waterPower", "parking", "fireSafety", "photos", "blockers",
    "positioning", "highlights", "recommendedFormats", "cooperationModes",
    "investmentLevel", "tags", "marketingTitle", "marketingSummary",
    "level", "publishStatus", "collector", "reviewer", "ownershipChecked",
    "publicInfoChecked", "riskChecked", "reviewNotes", "verification"
  ]
  const result = Object.fromEntries(names.map(name => [name, getField(name)]))
  if (forceDraft) result.publishStatus = "draft"
  result.updatedAt = new Date().toISOString().slice(0, 10)
  return result
}

function validatePublish(showMessage = true) {
  const level = getField("level")
  const status = getField("publishStatus")
  const checks = ["ownershipChecked", "publicInfoChecked", "riskChecked"].every(getField)
  const hasBlockers = Boolean(getField("blockers"))
  const warning = $("#publishWarning")
  const invalid = status === "published" && (
    !getField("positioning")
    || !getField("ownership")
    || !getField("verification")
    || (level === "A" && !checks)
    || ((level === "B" || level === "C") && !hasBlockers)
  )

  warning.classList.toggle("error", invalid)
  warning.textContent = invalid
    ? "当前资料不满足发布条件：请补齐商业定位、权属说明、公开声明；A类需完成三项核验，B/C类需填写限制条件。"
    : "审核规则通过。发布后仍须以现场核验和正式协议作为最终依据。"

  if (invalid && showMessage) showPanel("review")
  return !invalid
}

function generatePackage() {
  const village = getField("village") || "永湖"
  const type = getField("type") || "闲置空间"
  const area = getField("area") || "面积待实测"
  const name = getField("name") || `${village}${type}`

  const templates = {
    "闲置厂房": {
      positioning: `${village}的乡村产业工坊、农产品展销与青年主理人孵化节点`,
      formats: ["农产品加工与展销", "青年主理人工坊", "研学实践基地", "直播电商空间"],
      highlights: ["空间体量适合分区和分期运营", "可通过轻改造先验证招商需求", "有条件形成生产、展示、体验和销售复合场景"],
      investment: "中等投入，建议先开放一个最小试运营分区"
    },
    "闲置老屋": {
      positioning: `${village}在地文化体验与乡村生活方式消费空间`,
      formats: ["乡村茶室", "主理人工作室", "非遗手作", "小型民宿或阅读空间"],
      highlights: ["建筑肌理具有在地文化辨识度", "适合7—30天快闪验证", "可通过旧物、村民故事和轻餐饮形成内容场景"],
      investment: "轻至中等投入，先完成安全和基础修缮"
    },
    "公共场地": {
      positioning: `${village}周末市集、节庆活动与农产品发布的公共运营场`,
      formats: ["周末农夫市集", "节庆快闪", "亲子活动", "农产品发布"],
      highlights: ["适合快速组织阶段性活动", "可低成本验证客流与消费", "便于村集体和在地商户共同参与"],
      investment: "轻投入，以移动设施和活动联营优先"
    },
    "农田果园": {
      positioning: `${village}农事体验、共享认领与季节性采摘运营基地`,
      formats: ["亲子农事", "共享农场", "季节采摘", "自然教育"],
      highlights: ["农业生产本身就是持续更新的体验内容", "可形成认领、采摘、研学和农产品销售收入", "适合建立会员和复购关系"],
      investment: "轻投入起步，重点投入服务、安全与预约管理"
    },
    "生态节点": {
      positioning: `${village}户外运动、自然教育和轻量补给服务节点`,
      formats: ["骑行补给", "移动咖啡", "自然课堂", "轻露营服务"],
      highlights: ["依托自然景观形成停留理由", "可使用移动设施先验证客流", "适合与五村线路和社群活动联动"],
      investment: "先轻资产测试，避免未经验证的固定建设"
    },
    "商业物业": {
      positioning: `${village}游客服务、特色消费与五村产品转化节点`,
      formats: ["特色餐饮", "乡村茶饮", "农产品零售", "游客服务"],
      highlights: ["可直接承接游客即时消费", "适合形成路线集散与产品销售闭环", "便于沉淀订单和客户数据"],
      investment: "根据现有装修条件确定，优先最小营业单元"
    }
  }

  const plan = templates[type] || templates["闲置老屋"]
  setField("positioning", plan.positioning)
  setField("recommendedFormats", plan.formats.join("\n"))
  setField("highlights", plan.highlights.join("\n"))
  setField("cooperationModes", "短期试运营\n租赁经营\n联合运营")
  setField("investmentLevel", plan.investment)
  setField("tags", plan.formats.slice(0, 3).join("、"))
  setField("marketingTitle", `${name}（${area}）：招募${plan.formats[0]}合作伙伴`)
  setField("marketingSummary", `${plan.positioning}。建议以低门槛试运营验证真实需求，合作条件以现场核验和正式协议为准。`)
  showPanel("package")
}

function upsertResource(forceDraft = false) {
  const resource = formToResource(forceDraft)
  if (!resource.id || !resource.name || !resource.village) {
    showPanel("collection")
    alert("请先填写资源编号、资源名称和所属村。")
    return false
  }
  if (!forceDraft && !validatePublish()) return false
  const duplicate = resources.find(item => item.id === resource.id && item.id !== editingId)
  if (duplicate) {
    alert("资源编号已存在，请使用唯一编号。")
    return false
  }
  const index = resources.findIndex(item => item.id === editingId)
  if (index >= 0) resources[index] = resource
  else resources.unshift(resource)
  editingId = resource.id
  saveResources()
  editor.close()
  return true
}

function toCloudRecord(resource) {
  const lines = value => splitLines(value)
  const rawCover = lines(resource.photos)[0] || ""
  const cover = rawCover.startsWith("../yonghu-miniprogram")
    ? rawCover.replace("../yonghu-miniprogram", "")
    : rawCover
  return {
    id: resource.id,
    name: resource.name,
    village: resource.village,
    level: resource.level,
    levelLabel: resource.level === "A" ? "可立即招商" : resource.level === "B" ? "整改后可招商" : "储备孵化",
    type: resource.type,
    area: resource.area || "待实测",
    location: resource.location,
    cover: cover || "/assets/scenic/fortress-hero.jpg",
    tags: lines(resource.tags),
    positioning: resource.positioning,
    highlights: lines(resource.highlights),
    recommendedFormats: lines(resource.recommendedFormats),
    cooperationModes: lines(resource.cooperationModes),
    infrastructure: {
      road: resource.road || "待核验",
      waterPower: resource.waterPower || "待核验",
      parking: resource.parking || "待核验",
      fireSafety: resource.fireSafety || "待评估"
    },
    ownership: resource.ownership,
    blockers: lines(resource.blockers),
    investmentLevel: resource.investmentLevel,
    marketingTitle: resource.marketingTitle,
    marketingSummary: resource.marketingSummary,
    publishStatus: resource.publishStatus,
    verification: resource.verification,
    updatedAt: resource.updatedAt
  }
}

function exportData() {
  const records = resources.map(toCloudRecord)
  const blob = new Blob([JSON.stringify(records, null, 2)], { type: "application/json;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `永湖空间资源_${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

function importData(file) {
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result)
      if (!Array.isArray(parsed)) throw new Error("数据必须是数组")
      resources = parsed.map(item => ({
        ...item,
        photos: Array.isArray(item.photos) ? item.photos.join("\n") : (item.photos || item.cover || ""),
        tags: Array.isArray(item.tags) ? item.tags.join("、") : (item.tags || ""),
        highlights: Array.isArray(item.highlights) ? item.highlights.join("\n") : (item.highlights || ""),
        recommendedFormats: Array.isArray(item.recommendedFormats) ? item.recommendedFormats.join("\n") : (item.recommendedFormats || ""),
        cooperationModes: Array.isArray(item.cooperationModes) ? item.cooperationModes.join("\n") : (item.cooperationModes || ""),
        blockers: Array.isArray(item.blockers) ? item.blockers.join("\n") : (item.blockers || ""),
        road: item.road || item.infrastructure?.road || "",
        waterPower: item.waterPower || item.infrastructure?.waterPower || "",
        parking: item.parking || item.infrastructure?.parking || "",
        fireSafety: item.fireSafety || item.infrastructure?.fireSafety || ""
      }))
      saveResources()
      alert(`已导入 ${resources.length} 条资源。`)
    } catch (error) {
      alert(`导入失败：${error.message}`)
    }
  }
  reader.readAsText(file)
}

$("#newBtn").addEventListener("click", () => openEditor())
$("#closeEditor").addEventListener("click", () => editor.close())
$("#generateBtn").addEventListener("click", generatePackage)
$("#saveDraftBtn").addEventListener("click", () => upsertResource(true))
$("#exportBtn").addEventListener("click", exportData)
$("#importBtn").addEventListener("click", () => $("#importFile").click())
$("#importFile").addEventListener("change", event => {
  if (event.target.files[0]) importData(event.target.files[0])
  event.target.value = ""
})

$("#deleteBtn").addEventListener("click", () => {
  if (!editingId || !confirm("确定删除这条资源档案吗？")) return
  resources = resources.filter(item => item.id !== editingId)
  saveResources()
  editor.close()
})

form.addEventListener("submit", event => {
  event.preventDefault()
  upsertResource(false)
})

$$(".form-tabs button").forEach(button => button.addEventListener("click", () => showPanel(button.dataset.tab)))
;["villageFilter", "statusFilter", "searchInput"].forEach(id => $(`#${id}`).addEventListener("input", renderCards))
$("#resourceGrid").addEventListener("click", event => {
  const button = event.target.closest("[data-edit]")
  if (button) openEditor(button.dataset.edit)
})

render()
