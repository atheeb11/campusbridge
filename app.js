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

const events = [
  { day: "14", month: "OCT", title: "Global Student Mixer", meta: "Hart House · 6:00 PM" },
  { day: "16", month: "OCT", title: "Coffee & Conversation", meta: "Robarts Library · 4:30 PM" },
  { day: "19", month: "OCT", title: "Internship Prep Workshop", meta: "Career Centre · 2:00 PM" },
];

let activeFilter = "All";
let searchQuery = "";
let toastTimer;
const feed = document.querySelector("#feed-posts");
const toast = document.querySelector("#toast");
const dialog = document.querySelector("#post-dialog");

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
      <span class="story-ring">${story.own ? "+" : `<img src="${avatar(story.image, 96)}" alt="" />`}</span>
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
    const categoryMatches = activeFilter === "All" || post.category === activeFilter;
    const searchable = `${post.name} ${post.detail} ${post.text} ${post.category}`.toLowerCase();
    return categoryMatches && searchable.includes(searchQuery.toLowerCase());
  });

  feed.innerHTML = visible.length ? visible.map((post) => `
    <article class="post-card panel" data-post-id="${post.id}">
      <div class="post-topline">
        <img class="post-avatar" src="${avatar(post.avatar)}" alt="" />
        <div class="post-author"><strong>${post.name} <span class="verified">✓</span></strong><p>${post.detail}</p></div>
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
  feed.querySelectorAll("[data-post-menu]").forEach((button) => button.addEventListener("click", () => showToast("Thanks for helping keep CampusBridge welcoming.")));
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
    throw new Error("Bridge AI needs the Gemini-enabled app server; it is not available on this static demo.");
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
      <button class="connect-button" type="button" data-connect="${index}">Connect</button>
    </div>
  `).join("");
  list.querySelectorAll("[data-connect]").forEach((button) => button.addEventListener("click", () => {
    const isConnected = button.classList.toggle("connected");
    button.textContent = isConnected ? "Sent ✓" : "Connect";
    showToast(isConnected ? "Connection request sent" : "Connection request cancelled");
  }));
}

function renderEvents() {
  document.querySelector("#event-list").innerHTML = events.map((event) => `
    <div class="event-item">
      <div class="event-date"><strong>${event.day}</strong><span>${event.month}</span></div>
      <div class="event-info"><strong>${event.title}</strong><p>${event.meta}</p></div>
    </div>
  `).join("");
}

document.querySelectorAll("[data-filter]").forEach((button) => button.addEventListener("click", () => {
  activeFilter = button.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach((filter) => filter.classList.toggle("selected", filter === button));
  renderPosts();
}));

document.querySelector("#global-search").addEventListener("input", (event) => {
  searchQuery = event.target.value.trim();
  renderPosts();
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
    id: Date.now(), name: "Maya Chen", detail: "Design student · University of Toronto · just now",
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
  answer.textContent = "Bridge AI is thinking";
  answer.className = "ai-answer visible loading loading-dots";
  try {
    answer.textContent = await askGemini("advice", question);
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
  if (view === "explore") {
    document.querySelector(".stories-panel").scrollIntoView({ behavior: "smooth", block: "start" });
    showToast("Discover students and communities on your campus");
  }
  if (view === "events") {
    showToast("Campus events are coming up in your community");
    document.querySelector("#event-list")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  if (view === "messages") showToast("Your messages are ready — say hello to a new connection!");
}));

document.querySelectorAll("[data-open-profile]").forEach((button) => button.addEventListener("click", () => showToast("Your student profile is looking good, Maya!")));
document.querySelectorAll("[data-toast]").forEach((button) => button.addEventListener("click", () => showToast(button.dataset.toast)));
document.querySelector("#sort-button").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const newestFirst = button.dataset.sort !== "newest";
  button.dataset.sort = newestFirst ? "newest" : "for-you";
  button.querySelector("span").textContent = newestFirst ? "Newest" : "For you";
  posts.reverse();
  renderPosts();
});

renderStories();
renderPosts();
renderPeople();
renderEvents();
