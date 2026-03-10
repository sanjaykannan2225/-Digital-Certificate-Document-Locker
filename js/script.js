/**********************
 * AUTH SECTION
 **********************/

function register(){
  localStorage.setItem(regUser.value, regPass.value);
  alert("Registered Successfully");
  window.location = "index.html";
}

function login(){
  if(localStorage.getItem(loginUser.value) === loginPass.value){
    localStorage.setItem("currentUser", loginUser.value);
    window.location = "dashboard.html";
  }else{
    alert("Invalid Login");
  }
}

function logout(){
  localStorage.removeItem("currentUser");
  window.location = "index.html";
}

/**********************
 * DOCUMENT UPLOAD
 **********************/

function uploadDoc(){
  const fileInput = document.getElementById("fileInput");
  const files = fileInput.files;

  if(!files || files.length === 0){
    alert("Please select file(s)");
    return;
  }

  const user = localStorage.getItem("currentUser");
  let docs = JSON.parse(localStorage.getItem(user + "_docs")) || [];

  const MAX_SIZE = 2 * 1024 * 1024; // 2MB

  Array.from(files).forEach(file => {

    // File size check
    if(file.size > MAX_SIZE){
      alert(file.name + " is larger than 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = function(){
      docs.push({
        name: file.name,
        data: reader.result, // Base64
        type: file.type.includes("pdf") ? "PDF" : "IMAGE"
      });

      localStorage.setItem(user + "_docs", JSON.stringify(docs));
      loadDocs();
    };

    reader.readAsDataURL(file);
  });

  fileInput.value = ""; // reset input
}


/**********************
 * LOAD DOCUMENTS
 **********************/

function loadDocs(){
  const user = localStorage.getItem("currentUser");
  if(!user) return;

  const docs = JSON.parse(localStorage.getItem(user + "_docs")) || [];
  const list = document.getElementById("docList");
  if(!list) return;

  list.innerHTML = "";

  docs.forEach((d, i) => {
    const badge = d.type === "PDF"
      ? `<span class="badge pdf">PDF</span>`
      : `<span class="badge img">IMG</span>`;

    list.innerHTML += `
      <li>
        <div>${badge} ${d.name}</div>
        <div class="actions">
          <button onclick="viewDoc(${i})">View</button>
          <button class="del" onclick="deleteDoc(${i})">Delete</button>
        </div>
      </li>
    `;
  });
}

/**********************
 * VIEW DOCUMENT
 **********************/

function viewDoc(index){
  const user = localStorage.getItem("currentUser");
  const docs = JSON.parse(localStorage.getItem(user + "_docs"));
  const doc = docs[index];

  const body = document.getElementById("previewBody");
  if(!body) return;

  if(doc.type === "PDF"){
    body.innerHTML = `<iframe src="${doc.data}"></iframe>`;
  }else{
    body.innerHTML = `<img src="${doc.data}">`;
  }

  document.getElementById("previewModal").style.display = "flex";
}

function closePreview(){
  document.getElementById("previewModal").style.display = "none";
}

/**********************
 * DELETE DOCUMENT
 **********************/

function deleteDoc(index){
  const user = localStorage.getItem("currentUser");
  const docs = JSON.parse(localStorage.getItem(user + "_docs"));
  docs.splice(index, 1);
  localStorage.setItem(user + "_docs", JSON.stringify(docs));
  loadDocs();
}

/**********************
 * OPTIONAL EFFECTS (SAFE)
 **********************/

/* Particles – run ONLY if canvas exists */
const canvas = document.getElementById("particles");
if(canvas){
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  for(let i=0;i<40;i++){
    particles.push({
      x:Math.random()*canvas.width,
      y:Math.random()*canvas.height,
      r:Math.random()*2+1,
      dx:(Math.random()-0.5)*0.4,
      dy:(Math.random()-0.5)*0.4
    });
  }

  function animateParticles(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle="rgba(0,180,255,0.6)";
    particles.forEach(p=>{
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fill();

      p.x+=p.dx;
      p.y+=p.dy;

      if(p.x<0||p.x>canvas.width) p.dx*=-1;
      if(p.y<0||p.y>canvas.height) p.dy*=-1;
    });
    requestAnimationFrame(animateParticles);
  }
  animateParticles();
}

/* Mouse glow – ONLY if element exists */
const glow = document.getElementById("cursor-glow");
if(glow){
  document.addEventListener("mousemove", e=>{
    glow.style.left = e.clientX + "px";
    glow.style.top  = e.clientY + "px";
  });
}

// ===== FIX: UPLOAD BUTTON EVENT BIND =====
document.addEventListener("DOMContentLoaded", () => {
  const uploadBtn = document.getElementById("uploadBtn");
  if(uploadBtn){
    uploadBtn.addEventListener("click", uploadDoc);
  }
});

