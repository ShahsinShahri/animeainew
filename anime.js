const input = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const result = document.getElementById("result");
const loadingBar = document.getElementById("loadingBar");

async function startDetection() {
  const image = input.files[0];
  if (!image) return alert("Upload image first");

  // image preview
  preview.innerHTML = `<img src="${URL.createObjectURL(image)}" class="img-preview">`;

  loadingBar.classList.remove("d-none");
  const bar = loadingBar.querySelector(".progress-bar");

  let progress = 0;
  const interval = setInterval(() => {
    progress += 10;
    bar.style.width = progress + "%";
    if (progress >= 90) clearInterval(interval);
  }, 200);

  const formData = new FormData();
  formData.append("image", image);

  try {
    const res = await fetch("https://api.trace.moe/search", {
      method: "POST",
      body: formData
    });

    const data = await res.json();
    bar.style.width = "100%";

    const match = data.result[0];
    const confidence = (match.similarity * 100).toFixed(2);

    let color = confidence > 85 ? "lime" : confidence > 60 ? "orange" : "red";

    result.innerHTML = `
      <h5>${match.filename}</h5>
      <p><b>Episode:</b> ${match.episode}</p>
      <p><b>Time:</b> ${match.from.toFixed(2)}s</p>
      <p><b>Confidence:</b> <span style="color:${color}">${confidence}%</span></p>

      <div class="mt-3">
        <small class="text-info">Preview Scene</small>
        <video src="${match.video}" autoplay loop muted class="video-preview"></video>
      </div>

      <button class="btn btn-warning mt-3" onclick="location.reload()">
        Try Another
      </button>
    `;

  } catch (err) {
    result.innerHTML = "Error detecting image";
  }
}

// drag & drop
document.body.addEventListener("dragover", e => e.preventDefault());
document.body.addEventListener("drop", e => {
  e.preventDefault();
  input.files = e.dataTransfer.files;
});