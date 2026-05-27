/* ============ getting elements ============ */
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const openCamBtn = document.getElementById("openCam");
const captureBtn = document.getElementById("captureBtn");
const retakeBtn = document.getElementById("retakeBtn");
const backBtn = document.getElementById("backBtn");
const ctx = canvas.getContext("2d");
let stream = null; // holds the active camera stream
 
/* ============ initial button states ============ */
// hide capture and retake until camera is open
captureBtn.style.display = "none";
retakeBtn.style.display = "none";
 
/* ============ open camera ============ */
openCamBtn.addEventListener("click", async () => {
    try {
        // request camera access from the browser
        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user" },  // front camera by default and also for laptop usage
            audio: false
        });
        video.srcObject = stream;       // feed live stream/on-going video into the <video> element
        video.style.display = "block";
        canvas.style.display = "none";    // hide canvas while camera is live
        openCamBtn.style.display = "none";  // hide open button
        captureBtn.style.display = "inline-block";  // show capture button
    } catch (err) {
        // user denied permission or no camera found
        alert("Could not access camera: " + err.message);
    }
});
 
/* ============ capture canvas ============ */
captureBtn.addEventListener("click", () => {
    if (!stream) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    // stop camera for security & privacy purposes
    stream.getTracks().forEach(track => track.stop());
    stream = null;
    video.style.display = "none";
    canvas.style.display = "block";
    captureBtn.style.display = "none";
    retakeBtn.style.display = "inline-block";
    //save the image and show an "Annotate" button
    const imageData = canvas.toDataURL("image/png");
    localStorage.setItem("webcamCapture", imageData);
    showAnnotateBtn();
});
 
/* ============ retake — restart camera ============ */
retakeBtn.addEventListener("click", async () => {
    // clear the old canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.style.display = "none";
    retakeBtn.style.display = "none";
    // restart the camera
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user" },
            audio: false
        });
        video.srcObject = stream;
        video.style.display = "block";
        captureBtn.style.display = "inline-block";
    } catch (err) {
        alert("Could not access camera: " + err.message);
    }
});
 
/* ============ back button ============ */
backBtn.addEventListener("click", () => {
    // stop camera if still running before leaving
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
    window.history.back();  // go to previous page
});
 
/* ============ stop camera if user leaves page ============ */
window.addEventListener("beforeunload", () => {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
});
 

/* =================================================== ONCE IMAGE HAS BEEN CAPTURED ============================================= */
function showAnnotateBtn() {
    // only create it once
    if (document.getElementById("annotateBtn")) return;
    const btn = document.createElement("button");
    btn.id = "annotateBtn";
    btn.textContent = "Annotate Image →";
    btn.style.cssText = `
        background: #4f6ef7;
        border: none;
        color: white;
        padding: 12px 22px;
        border-radius: 10px;
        cursor: pointer;
        font-weight: 600;
        font-size: 1rem;
    `;
    btn.addEventListener("click", () => {
        const imageData = canvas.toDataURL("image/png");   // convert current canvas to image
        localStorage.setItem("webcamCapture", imageData);  // store temporarily
        window.location.href = "./annotatePG.html";
    });
    document.querySelector(".actions").appendChild(btn);
}

// if a webcam image was passed from the webcam page, load it
window.addEventListener("load", () => {
    const webcamData = localStorage.getItem("webcamCapture");
    if (!webcamData) return;
    localStorage.removeItem("webcamCapture"); // clear it after use
    img = new Image();
    img.src = webcamData;
    img.onload = () => {
        const areaRect = carea.getBoundingClientRect();
        const w = areaRect.width * 0.95;
        const h = areaRect.height * 0.95;

        canvas.width = w;
        canvas.height = h;
        canvas.style.width = w + "px";
        canvas.style.height = h + "px";

        boxes = [];
        cntxt.clearRect(0, 0, w, h);
        cntxt.drawImage(img, 0, 0, w, h);
        uploadBtn.style.display = "none";
        carea.style.background = "transparent";
        carea.style.border = "none";
    };
});


