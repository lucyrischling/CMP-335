/// GitHub REST API — public data, no key needed
/// (limit: about 60 requests per hour from one computer)
const API = "https://api.github.com";

/// the repos from the last search, kept so the filter can re-draw without fetching again
let allRepos = [];

document.getElementById("searchForm").addEventListener("submit", searchUser);
document.getElementById("filter").addEventListener("input", drawRepos);
document.getElementById("sort").addEventListener("change", drawRepos);

async function searchUser(event) {
    event.preventDefault();

    let usernameInput = document.getElementById("username");
    let username = usernameInput.value.trim();

    /// validate: username can't be empty
    if (username === "") {
        usernameInput.classList.add("is-invalid");
        return;
    }
    usernameInput.classList.remove("is-invalid");

    /// reset the page
    hide("errorBox");
    hide("profile");
    hide("filterRow");
    document.getElementById("repos").textContent = "";
    document.getElementById("filter").value = "";
    show("loading");

    try {
        /// ask for the profile and the repos at the same time
        let name = encodeURIComponent(username);
        let [userResponse, repoResponse] = await Promise.all([
            fetch(API + "/users/" + name),
            fetch(API + "/users/" + name + "/repos?per_page=100")
        ]);

        if (userResponse.status === 404) {
            throw new Error('No GitHub user named "' + username + '".');
        }
        if (userResponse.status === 403) {
            throw new Error("GitHub's hourly limit was reached. Wait a bit and try again.");
        }
        if (!userResponse.ok || !repoResponse.ok) {
            throw new Error("GitHub returned status " + userResponse.status + ".");
        }

        let user = await userResponse.json();
        allRepos = await repoResponse.json();

        showProfile(user);
        show("filterRow");
        drawRepos();
    } catch (error) {
        console.error(error);
        let errorBox = document.getElementById("errorBox");
        errorBox.textContent = error.message;
        show("errorBox");
    } finally {
        hide("loading");
    }
}

function showProfile(user) {
    let avatar = document.getElementById("avatar");
    avatar.src = user.avatar_url;
    avatar.alt = "Profile picture of " + user.login;

    document.getElementById("profileName").textContent = user.name ? user.name + " (" + user.login + ")" : user.login;
    document.getElementById("profileBio").textContent = user.bio || "No bio.";
    document.getElementById("profileLink").href = user.html_url;
    document.getElementById("repoCount").textContent = user.public_repos + " public repos";
    document.getElementById("followerCount").textContent = user.followers + " followers";

    show("profile");
}

/// sort + filter the saved repos, then make a Bootstrap card for each
function drawRepos() {
    let container = document.getElementById("repos");
    container.textContent = "";

    if (allRepos.length === 0) {
        return;
    }

    let filterText = document.getElementById("filter").value.trim().toLowerCase();
    let sortBy = document.getElementById("sort").value;

    let repos = allRepos.filter(function (repo) {
        let name = repo.name.toLowerCase();
        let language = (repo.language || "").toLowerCase();
        return name.includes(filterText) || language.includes(filterText);
    });

    repos.sort(function (a, b) {
        if (sortBy === "stars") {
            return b.stargazers_count - a.stargazers_count;
        }
        if (sortBy === "name") {
            return a.name.localeCompare(b.name);
        }
        return new Date(b.updated_at) - new Date(a.updated_at);
    });

    if (repos.length === 0) {
        let p = document.createElement("p");
        p.className = "text-muted";
        p.textContent = "No repos match that filter.";
        container.appendChild(p);
        return;
    }

    for (let i = 0; i < repos.length; i++) {
        container.appendChild(makeRepoCard(repos[i]));
    }
}

/// builds one card (textContent everywhere so nothing from GitHub runs as HTML)
function makeRepoCard(repo) {
    let column = document.createElement("div");
    column.className = "col-sm-6 col-lg-4";

    let card = document.createElement("div");
    card.className = "card repo-card";

    let body = document.createElement("div");
    body.className = "card-body d-flex flex-column";

    let title = document.createElement("h3");
    title.className = "card-title h6";
    let link = document.createElement("a");
    link.href = repo.html_url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = repo.name;
    title.appendChild(link);

    let description = document.createElement("p");
    description.className = "card-text small flex-grow-1";
    description.textContent = repo.description || "No description.";

    let stats = document.createElement("div");
    stats.className = "repo-stats d-flex flex-wrap gap-2";
    stats.appendChild(makeBadge(repo.language || "No language", "text-bg-info"));
    stats.appendChild(makeBadge("★ " + repo.stargazers_count, "text-bg-warning"));
    stats.appendChild(makeBadge("Forks " + repo.forks_count, "text-bg-light border"));

    let updated = document.createElement("p");
    updated.className = "text-muted small mt-2 mb-0";
    updated.textContent = "Updated " + new Date(repo.updated_at).toLocaleDateString();

    body.appendChild(title);
    body.appendChild(description);
    body.appendChild(stats);
    body.appendChild(updated);
    card.appendChild(body);
    column.appendChild(card);
    return column;
}

function makeBadge(text, style) {
    let badge = document.createElement("span");
    badge.className = "badge " + style;
    badge.textContent = text;
    return badge;
}

function show(id) {
    document.getElementById(id).classList.remove("d-none");
}

function hide(id) {
    document.getElementById(id).classList.add("d-none");
}
