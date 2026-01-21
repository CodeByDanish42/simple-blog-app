/***********************
  LOCAL STORAGE HELPERS
************************/
function saveToLocalStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function loadFromLocalStorage(key) {
  return JSON.parse(localStorage.getItem(key));
}

/***********************
  PASSWORD HASHING
************************/
function hashPassword(password) {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = (hash << 5) - hash + password.charCodeAt(i);
    hash = hash & hash; // convert to 32bit integer
  }
  return hash.toString();
}

/***********************
  LOAD DATA
************************/
let users = loadFromLocalStorage("users") || [];
let blogPosts = loadFromLocalStorage("posts") || [];
let loggedInUser = loadFromLocalStorage("loggedInUser");

/***********************
  AUTO LOGIN
************************/
if (loggedInUser) {
  showDashboard();
}

/***********************
  SIGNUP
************************/
function signup() {
  let username = signupUsername.value.trim();
  let password = signupPassword.value.trim();

  if (!username || !password) {
    signupMsg.innerText = "Please fill all fields";
    return;
  }

  let userExists = users.some(user => user.username === username);
  if (userExists) {
    signupMsg.innerText = "Username already exists";
    return;
  }

  let hashedPassword = hashPassword(password);

  users.push({
    username: username,
    password: hashedPassword
  });

  saveToLocalStorage("users", users);

  signupMsg.innerText = "Signup successful! You can login now.";
  signupUsername.value = "";
  signupPassword.value = "";
}

/***********************
  LOGIN
************************/
function login() {
  let username = loginUsername.value.trim();
  let password = loginPassword.value.trim();
  let hashedPassword = hashPassword(password);

  let user = users.find(
    u => u.username === username && u.password === hashedPassword
  );

  if (!user) {
    loginMsg.innerText = "Invalid username or password";
    return;
  }

  loggedInUser = username;
  saveToLocalStorage("loggedInUser", loggedInUser);

  showDashboard();
}

/***********************
  LOGOUT
************************/
function logout() {
  localStorage.removeItem("loggedInUser");
  location.reload();
}

/***********************
  ADD POST
************************/
function addPost() {
  let title = postTitle.value.trim();
  let content = postContent.value.trim();

  if (!title || !content) {
    return;
  }

  let post = {
    id: Date.now(),
    title: title,
    content: content,
    author: loggedInUser,
    timestamp: new Date().toLocaleString()
  };

  blogPosts.push(post);
  saveToLocalStorage("posts", blogPosts);

  postTitle.value = "";
  postContent.value = "";

  renderPosts();
}

/***********************
  DELETE POST
************************/
function deletePost(id) {
  blogPosts = blogPosts.filter(post => post.id !== id);
  saveToLocalStorage("posts", blogPosts);
  renderPosts();
}

/***********************
  RENDER POSTS
************************/
function renderPosts() {
  let myPosts = blogPosts.filter(
    post => post.author === loggedInUser
  );

  posts.innerHTML = "";

  if (myPosts.length === 0) {
    posts.innerHTML = "<p>No posts yet.</p>";
    return;
  }

  myPosts.forEach(post => {
    posts.innerHTML += `
      <div class="post">
        <h4>${post.title}</h4>
        <p>${post.content}</p>
        <small>${post.timestamp}</small><br><br>
        <button onclick="deletePost(${post.id})">Delete</button>
      </div>
    `;
  });
}

/***********************
  DASHBOARD VIEW
************************/
function showDashboard() {
  signupBox.classList.add("hidden");
  loginBox.classList.add("hidden");
  dashboard.classList.remove("hidden");

  currentUser.innerText = loggedInUser;
  renderPosts();
}
