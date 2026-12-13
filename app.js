const avatar = (id) => {
  const image = {
    "photo-1534528741775-53994a69daeb": "avatar-maya.svg",
    "photo-1531123897727-8f129e1688ce": "avatar-aiko.svg",
    "photo-1500648767791-00dcc994a43e": "avatar-daniel.svg",
    "photo-1544005313-94ddf0286df2": "avatar-sofia.svg",
    "photo-1506794778202-cad84cf45f1d": "avatar-arjun.svg",
    "photo-1522383225653-ed111181a951": "cherry-campus.svg",
  }[id] || "avatar-maya.svg";
  return `./assets/${image}`;
};

const people = [
  { name: "Aiko Tanaka", detail: "Computer Science · Japan", flag: "🇯🇵", image: "photo-1531123897727-8f129e1688ce" },
  { name: "Daniel Okafor", detail: "Business · Nigeria", flag: "🇳🇬", image: "photo-1500648767791-00dcc994a43e" },
  { name: "Sofia Alvarez", detail: "Psychology · Mexico", flag: "🇲🇽", image: "photo-1544005313-94ddf0286df2" },
  { name: "Arjun Mehta", detail: "Engineering · India", flag: "🇮🇳", image: "photo-1506794778202-cad84cf45f1d" },
  { name: "Leila Haddad", detail: "Architecture · Lebanon", flag: "🇱🇧", image: "photo-1534528741775-53994a69daeb" },
];

const defaultProfile = {
  name: "Maya Chen",
  role: "Student",
  institution: "University of Toronto",
};
const storedProfile = localStorage.getItem("uniconnect-profile");
let userProfile = storedProfile ? JSON.parse(storedProfile) : defaultProfile;
let opportunities = [];
let savedOpportunities = JSON.parse(localStorage.getItem("uniconnect-saved-opportunities") || "[]");
let applicationStatuses = JSON.parse(localStorage.getItem("uniconnect-application-statuses") || "{}");
const followedStudents = new Set(["Aiko Tanaka", "Daniel Okafor"]);

const posts = [
  {
    id: 1, name: "Aiko Tanaka", detail: "Computer Science · 2nd year · 18 min ago", category: "Campus life",
    text: "My first time seeing the Toronto cherry blossoms 🌸 I almost walked past the whole lecture because I was taking pictures. Any other spots I should add to my list?",
    image: "photo-1522383225653-ed111181a951", photoAlt: "Pink cherry blossoms in spring", likes: 34, comments: 8,
    avatar: "photo-1531123897727-8f129e1688ce", liked: false, translation: "",
  },
  {
    id: 2, name: "Daniel Okafor", detail: "Business · 3rd year · 1 hr ago", category: "Opportunities",
    text: "Our African Students Association is hosting a welcome dinner this Friday! No need to be a member — just bring yourself and an appetite. I remember how much it meant to me when someone invited me along in first year. 💚",
    likes: 52, comments: 14, avatar: "photo-1500648767791-00dcc994a43e", liked: false, translation: "",
  },
  {
    id: 3, name: "Sofia Alvarez", detail: "Psychology · 1st year · 3 hrs ago", category: "Study",
    text: "Study tip that saved me this semester: the library has quiet floors AND group rooms you can book for free. Happy to show anyone around if you're new here 📚",
    likes: 21, comments: 5, avatar: "photo-1544005313-94ddf0286df2", liked: false, translation: "",
  },
];

let activeFilter = "All";
let searchQuery = "";
let toastTimer;
const feed = document.querySelector("#feed-posts");
const toast = document.querySelector("#toast");
const dialog = document.querySelector("#post-dialog");
const accountDialog = document.querySelector("#account-dialog");
const opportunityDialog = document.querySelector("#opportunity-dialog");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2600);
}

function renderStories() {
  const list = document.querySelector("#stories-list");
  const stories = [
    { name: "Your story", image: "photo-1534528741775-53994a69daeb", own: true },
    ...people.slice(0, 4).map((person) => ({ name: person.name.split(" ")[0], image: person.image })),
    { name: "Noah", image: "photo-1506794778202-cad84cf45f1d" },
  ];
  list.innerHTML = stories.map((story) => `
    <button class="story ${story.own ? "add-story" : ""}" type="button" data-story="${story.name}">
      <span class="story-ring">${story.own ? "+" : `<img src="${avatar(story.image)}" alt="" />`}</span>
      <span class="story-name">${story.name}</span>
    </button>
  `).join("");
  list.querySelectorAll("[data-story]").forEach((button) => {
    button.addEventListener("click", () => button.dataset.story === "Your story"
      ? dialog.showModal()
      : showToast(`${button.dataset.story}'s story is ready to view`));
  });
}

function icon(name) {
  const paths = {
    heart: '<path d="M20.8 8.8c0 4.2-8.8 10-8.8 10s-8.8-5.8-8.8-10a4.6 4.6 0 0 1 8.8-1.8 4.6 4.6 0 0 1 8.8 1.8Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    comment: '<path d="M20.5 11.5a8.3 8.3 0 0 1-8.5 8.2 9 9 0 0 1-4-.9L3 20l1.3-4.1a8 8 0 0 1-1.3-4.4 8.3 8.3 0 0 1 8.5-8.2 8.3 8.3 0 0 1 9 8.2Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    share: '<path d="M14 4h6v6m-1-5-9 9M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${paths[name]}</svg>`;
}

function renderPosts() {
  const visible = posts.filter((post) => {
    const categoryMatches = ["All", "Global", "Following"].includes(activeFilter) || post.category === activeFilter;
    const followingMatches = activeFilter !== "Following" || followedStudents.has(post.name);
    const searchable = `${post.name} ${post.detail} ${post.text} ${post.category}`.toLowerCase();
    return categoryMatches && followingMatches && searchable.includes(searchQuery.toLowerCase());
  });

  feed.innerHTML = visible.length ? visible.map((post) => `
    <article class="post-card panel" data-post-id="${post.id}">
      <div class="post-topline">
        <img class="post-avatar" src="${avatar(post.avatar)}" alt="" />
        <div class="post-author"><strong>${post.name}</strong><p>${post.detail}</p></div>
        <span class="post-tag">${post.category}</span>
        <button class="post-menu" type="button" aria-label="More options" data-post-menu="${post.id}">···</button>
      </div>
      <p class="post-text">${escapeHtml(post.text)}</p>
      ${post.translation ? `<p class="post-translation"><strong>Translated:</strong> ${escapeHtml(post.translation)}</p>` : ""}
      ${post.image ? `<img class="post-photo" src="${avatar(post.image)}" alt="${post.photoAlt}" loading="lazy" />` : ""}
      <div class="post-interactions"><span>💚 ${post.likes} people connected</span><span>${post.comments} comments</span></div>
      <div class="post-actions">
        <button class="post-action ${post.liked ? "liked" : ""}" type="button" data-like="${post.id}">${icon("heart")} <span>${post.liked ? "Liked" : "Like"}</span></button>
        <button class="post-action" type="button" data-comment="${post.id}">${icon("comment")} <span>Comment</span></button>
        <button class="post-action" type="button" data-translate="${post.id}">${icon("share")} <span>${post.translation ? "Translate again" : "Translate"}</span></button>
      </div>
    </article>
  `).join("") : `<div class="empty-state">No posts match that search yet. Try another topic or keyword.</div>`;

  feed.querySelectorAll("[data-like]").forEach((button) => button.addEventListener("click", () => {
    const post = posts.find((item) => item.id === Number(button.dataset.like));
    post.liked = !post.liked;
    post.likes += post.liked ? 1 : -1;
    renderPosts();
  }));
  feed.querySelectorAll("[data-comment]").forEach((button) => button.addEventListener("click", () => {
    const post = posts.find((item) => item.id === Number(button.dataset.comment));
    const comment = window.prompt(`Add a kind comment for ${post.name}:`);
    if (comment?.trim()) {
      post.comments += 1;
      renderPosts();
      showToast("Your comment was added");
    }
  }));
  feed.querySelectorAll("[data-translate]").forEach((button) => button.addEventListener("click", () => translatePost(Number(button.dataset.translate), button)));
  feed.querySelectorAll("[data-post-menu]").forEach((button) => button.addEventListener("click", () => showToast("Thanks for helping keep UniConnect welcoming.")));
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

async function askGemini(mode, text, language = "English") {
  const response = await fetch(new URL("./api/gemini", window.location.href), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode, text, language }),
  });
  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new Error("Gemini matching needs the secure app server; it is not available on this static demo.");
  }
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Gemini request failed.");
  return result.answer;
}

async function translatePost(id, button) {
  const post = posts.find((item) => item.id === id);
  const language = window.prompt("Translate this post to which language?", "English");
  if (!language?.trim()) return;
  const originalLabel = button.innerHTML;
  button.disabled = true;
  button.classList.add("translating");
  button.querySelector("span").textContent = "Translating…";
  try {
    post.translation = await askGemini("translate", post.text, language.trim());
    renderPosts();
  } catch (error) {
    showToast(error.message);
    button.disabled = false;
    button.classList.remove("translating");
    button.innerHTML = originalLabel;
  }
}

function renderPeople() {
  const list = document.querySelector("#people-list");
  list.innerHTML = people.slice(0, 4).map((person, index) => `
    <div class="person-row">
      <img src="${avatar(person.image)}" alt="" />
      <div class="person-info"><strong>${person.name}</strong><span>${person.detail}</span></div>
      <button class="connect-button ${followedStudents.has(person.name) ? "connected" : ""}" type="button" data-follow="${index}">${followedStudents.has(person.name) ? "Following" : "Follow"}</button>
    </div>
  `).join("");
  list.querySelectorAll("[data-follow]").forEach((button) => button.addEventListener("click", () => {
    const person = people[Number(button.dataset.follow)];
    const isFollowing = followedStudents.has(person.name);
    if (isFollowing) followedStudents.delete(person.name);
    else followedStudents.add(person.name);
    renderPeople();
    renderPosts();
    showToast(isFollowing ? `You unfollowed ${person.name}` : `You are now following ${person.name}`);
  }));
}

function renderEvents() {
  const featured = opportunities.slice(0, 3);
  document.querySelector("#event-list").innerHTML = featured.map((opportunity) => `
    <div class="event-item">
      <div class="event-date"><strong>↗</strong><span>${escapeHtml(opportunity.type.split(" ")[0])}</span></div>
      <div class="event-info"><strong>${escapeHtml(opportunity.title)}</strong><p>${escapeHtml(opportunity.region)} · ${escapeHtml(opportunity.level)}</p></div>
    </div>
  `).join("");
}

function renderProfile() {
  document.querySelector("#profile-name").textContent = userProfile.name;
  document.querySelector("#profile-subtitle").textContent = `${userProfile.role} · ${userProfile.institution}`;
  document.querySelector("#dialog-author-name").textContent = userProfile.name;
  document.querySelector("#dialog-author-institution").textContent = userProfile.institution;
}

function populateOpportunityFilters() {
  const types = [...new Set(opportunities.map((item) => item.type))];
  const regions = [...new Set(opportunities.map((item) => item.region))];
  document.querySelector("#opportunity-type").innerHTML += types.map((type) =>
    `<option value="${escapeHtml(type)}">${escapeHtml(type)}</option>`).join("");
  document.querySelector("#opportunity-region").innerHTML += regions.map((region) =>
    `<option value="${escapeHtml(region)}">${escapeHtml(region)}</option>`).join("");
}

function renderOpportunities() {
  const type = document.querySelector("#opportunity-type").value;
  const region = document.querySelector("#opportunity-region").value;
  const query = document.querySelector("#opportunity-search").value.trim().toLowerCase();
  const visible = opportunities.filter((item) => {
    const matchesType = !type || item.type === type;
    const matchesRegion = !region || item.region === region;
    const searchable = `${item.title} ${item.provider} ${item.type} ${item.region} ${item.level} ${item.summary}`.toLowerCase();
    return matchesType && matchesRegion && searchable.includes(query);
  });
  document.querySelector("#opportunity-count").textContent = `${visible.length} listings`;
  document.querySelector("#opportunity-list").innerHTML = visible.length ? visible.map((item) => `
    <article class="opportunity-card">
      <div class="opportunity-card-top"><span class="post-tag">${escapeHtml(item.type)}</span><button class="save-opportunity ${savedOpportunities.includes(item.id) ? "saved" : ""}" type="button" data-save-opportunity="${escapeHtml(item.id)}">${savedOpportunities.includes(item.id) ? "Saved ✓" : "＋ Save"}</button></div>
      <h3>${escapeHtml(item.title)}</h3>
      <p class="opportunity-provider">${escapeHtml(item.provider)} · ${escapeHtml(item.region)} · ${escapeHtml(item.level)}</p>
      <p class="opportunity-summary">${escapeHtml(item.summary)}</p>
      ${savedOpportunities.includes(item.id) ? `<label class="application-status">Application status <select data-status-opportunity="${escapeHtml(item.id)}"><option ${applicationStatuses[item.id] === "Not started" ? "selected" : ""}>Not started</option><option ${applicationStatuses[item.id] === "Preparing" ? "selected" : ""}>Preparing</option><option ${applicationStatuses[item.id] === "Applied" ? "selected" : ""}>Applied</option></select></label>` : ""}
      <div class="opportunity-actions"><button class="text-action" type="button" data-details-opportunity="${escapeHtml(item.id)}">View details <span>→</span></button><a class="source-link" href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">Official source ↗</a></div>
    </article>
  `).join("") : `<div class="empty-state">No listings match those filters. Try another type or region.</div>`;

  document.querySelectorAll("[data-save-opportunity]").forEach((button) => button.addEventListener("click", () => {
    const id = button.dataset.saveOpportunity;
    savedOpportunities = savedOpportunities.includes(id)
      ? savedOpportunities.filter((savedId) => savedId !== id)
      : [...savedOpportunities, id];
    localStorage.setItem("uniconnect-saved-opportunities", JSON.stringify(savedOpportunities));
    renderOpportunities();
    showToast(savedOpportunities.includes(id) ? "Opportunity saved" : "Opportunity removed from saved");
  }));
  document.querySelectorAll("[data-status-opportunity]").forEach((select) => select.addEventListener("change", () => {
    applicationStatuses[select.dataset.statusOpportunity] = select.value;
    localStorage.setItem("uniconnect-application-statuses", JSON.stringify(applicationStatuses));
    showToast("Application progress updated");
  }));
  document.querySelectorAll("[data-details-opportunity]").forEach((button) => button.addEventListener("click", () => {
    const item = opportunities.find((opportunity) => opportunity.id === button.dataset.detailsOpportunity);
    document.querySelector("#opportunity-details").innerHTML = `
      <span class="post-tag">${escapeHtml(item.type)}</span>
      <h2 class="opportunity-detail-title">${escapeHtml(item.title)}</h2>
      <p class="opportunity-provider">${escapeHtml(item.provider)} · ${escapeHtml(item.region)} · ${escapeHtml(item.level)}</p>
      <p class="opportunity-summary">${escapeHtml(item.summary)}</p>
      <p class="verification-note">Confirm current eligibility, funding, required documents, and deadlines on the official source. This catalogue does not guarantee eligibility.</p>
      <a class="primary-button source-button" href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open ${escapeHtml(item.source)} source ↗</a>
    `;
    opportunityDialog.showModal();
  }));
}

document.querySelectorAll("[data-filter]").forEach((button) => button.addEventListener("click", () => {
  activeFilter = button.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach((filter) => filter.classList.toggle("selected", filter === button));
  renderPosts();
}));

document.querySelector("#global-search").addEventListener("input", (event) => {
  searchQuery = event.target.value.trim();
  renderPosts();
  renderOpportunities();
  const peopleList = document.querySelector("#people-list");
  peopleList.querySelectorAll(".person-row").forEach((row) => {
    row.hidden = !row.textContent.toLowerCase().includes(searchQuery.toLowerCase());
  });
});

document.querySelectorAll(".open-composer, #mobile-create").forEach((button) => button.addEventListener("click", () => dialog.showModal()));
document.querySelector("#post-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = document.querySelector("#post-text").value.trim();
  if (!text) return;
  posts.unshift({
    id: Date.now(), name: userProfile.name, detail: `${userProfile.role} · ${userProfile.institution} · just now`,
    category: document.querySelector("#post-category").value, text,
    likes: 0, comments: 0, avatar: "photo-1534528741775-53994a69daeb", liked: false, translation: "",
  });
  activeFilter = "All";
  document.querySelectorAll("[data-filter]").forEach((filter) => filter.classList.toggle("selected", filter.dataset.filter === "All"));
  document.querySelector("#post-text").value = "";
  dialog.close();
  renderPosts();
  showToast("Your post is live in the community");
});

document.querySelector("#ai-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#ai-input");
  if (input.value.trim()) askAssistant(input.value.trim());
});

document.querySelectorAll("[data-question]").forEach((button) => button.addEventListener("click", () => askAssistant(button.dataset.question)));

async function askAssistant(question) {
  const answer = document.querySelector("#ai-answer");
  answer.textContent = "UniConnect AI is thinking";
  answer.className = "ai-answer visible loading loading-dots";
  try {
    answer.textContent = await askGemini("opportunities", question);
    answer.className = "ai-answer visible";
  } catch (error) {
    answer.textContent = error.message;
    answer.className = "ai-answer visible";
  }
  document.querySelector("#ai-input").value = "";
}

document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => {
  const view = button.dataset.view;
  document.querySelectorAll(".nav-link, .mobile-nav button").forEach((item) => item.classList.toggle("active", item.dataset.view === view));
  if (view === "home") window.scrollTo({ top: 0, behavior: "smooth" });
  if (view === "opportunities") document.querySelector("#opportunities-view").scrollIntoView({ behavior: "smooth", block: "start" });
  if (view === "explore") {
    document.querySelector(".stories-panel").scrollIntoView({ behavior: "smooth", block: "start" });
    showToast("Discover students and communities on your campus");
  }
  if (view === "messages") showToast("Messaging and groups are planned for Phase 2.");
  if (view === "courses") showToast("Courses and learning are planned for Phase 3.");
}));

function openAccountDialog() {
  document.querySelector("#account-dialog-title").textContent = localStorage.getItem("uniconnect-profile")
    ? "Edit your UniConnect demo profile"
    : "Create your UniConnect demo profile";
  document.querySelector("#account-name").value = userProfile.name;
  document.querySelector("#account-role").value = userProfile.role;
  document.querySelector("#account-institution").value = userProfile.institution;
  accountDialog.showModal();
}

document.querySelectorAll("[data-open-profile]").forEach((button) => button.addEventListener("click", openAccountDialog));
document.querySelector("#account-form").addEventListener("submit", (event) => {
  event.preventDefault();
  userProfile = {
    name: document.querySelector("#account-name").value.trim(),
    role: document.querySelector("#account-role").value,
    institution: document.querySelector("#account-institution").value.trim(),
  };
  localStorage.setItem("uniconnect-profile", JSON.stringify(userProfile));
  renderProfile();
  accountDialog.close();
  showToast("Demo profile saved in this browser");
});
document.querySelectorAll("[data-toast]").forEach((button) => button.addEventListener("click", () => showToast(button.dataset.toast)));
document.querySelector("#sort-button").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const newestFirst = button.dataset.sort !== "newest";
  button.dataset.sort = newestFirst ? "newest" : "for-you";
  button.querySelector("span").textContent = newestFirst ? "Newest" : "For you";
  posts.reverse();
  renderPosts();
});

document.querySelectorAll("#opportunity-search, #opportunity-type, #opportunity-region").forEach((field) => {
  field.addEventListener("input", renderOpportunities);
  field.addEventListener("change", renderOpportunities);
});

renderStories();
renderPosts();
renderPeople();
renderProfile();
fetch("./opportunities.json")
  .then((response) => {
    if (!response.ok) throw new Error(`Could not load opportunities (${response.status}).`);
    return response.json();
  })
  .then((data) => {
    opportunities = data;
    populateOpportunityFilters();
    renderOpportunities();
    renderEvents();
  })
  .catch((error) => {
    console.error("Could not load opportunity listings:", error);
    document.querySelector("#opportunity-list").innerHTML = `<div class="empty-state">Opportunity listings could not be loaded. Refresh the page to try again.</div>`;
  });

if (!storedProfile) accountDialog.showModal();
