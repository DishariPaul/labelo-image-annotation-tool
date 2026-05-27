/* ===============getting elements for the canvas area and image uploading================== */
const uploadBtn = document.getElementById("uploadBtn");
const imageUpload = document.getElementById("imageUpload");
const canvas = document.getElementById("canvas");
const carea = document.getElementById("area");
const cntxt = canvas.getContext("2d");
const exportBtn = document.getElementById("exportBtn");
const clearBtn = document.getElementById("clearBtn");
const labelInput = document.getElementById("labelInput");
const labelList = document.querySelector(".label-list");
const backBtn = document.getElementById("backBtn");
const guideBtn = document.getElementById("guideBtn");
const guideModal = document.getElementById("guideModal");
const closeModal = document.querySelector(".close-modal");
const closeGuide = document.getElementById("closeGuide");


/* ========================re-using old states====================== */
let img = new Image();
let startX, startY;
let endX, endY;
let isDrawing = false;
let boxes = [];
let pendingBox = null;
let selectedBoxIndex = -1;
let hoveredBoxIndex = -1;

/* ============================= to load the image captured using webcame into this annotation page ============================== */
window.addEventListener("load", () => {
    const webcamData = localStorage.getItem("webcamCapture");
    if (!webcamData) return;
    localStorage.removeItem("webcamCapture");
    img = new Image();
    img.src = webcamData;
    img.onload = () => {
        const rect = carea.getBoundingClientRect();
        const w = rect.width * 0.95;
        const h = rect.height * 0.95;
        canvas.width = w;
        canvas.height = h;
        boxes = [];
        cntxt.clearRect(0,0,w,h);
        cntxt.drawImage(img,0,0,w,h);
        uploadBtn.style.display = "none";
        carea.style.background = "transparent";
        carea.style.border = "none";
    };
});

/* ==================mouse movement for the boxes================= */
function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    // Scale factor between internal canvas pixels and displayed CSS pixels
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
    };
}
canvas.addEventListener("mousedown", (e) => {   //saves where the mouse started drawing
    const pos = getMousePos(e);
    startX = pos.x;
    startY = pos.y;
    isDrawing = true;
});
canvas.addEventListener("mousemove", (e) => {
    const pos = getMousePos(e);
    const x = pos.x;
    const y = pos.y;
    // detect hover when NOT drawing
    if (!isDrawing) {
        hoveredBoxIndex = boxes.findIndex(box =>
            x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height
        );
        redrawCanvas();
        return;
    }
    // drawing logic
    endX = x;
    endY = y;
    cntxt.clearRect(0, 0, canvas.width, canvas.height);     //clear the canvas
    cntxt.drawImage(img, 0, 0, canvas.width, canvas.height);     //redraws the image 
    //redraw the existing boxes
    boxes.forEach((box, i) => {
        if (i === hoveredBoxIndex) {
            cntxt.strokeStyle = "#FFD700";
            cntxt.lineWidth = 3;
        } else {
            cntxt.strokeStyle = "#08CB00";
            cntxt.lineWidth = 2;
        }
        cntxt.strokeRect(box.x, box.y, box.width, box.height);
    });
    //draw the current annotation box
    cntxt.setLineDash([10,5]);      //dashed line for the box ---> draws 10px of line with 5px gap & repeat
    cntxt.strokeStyle = "#4300FF";
    cntxt.lineWidth = 3;
    cntxt.strokeRect(startX, startY, endX-startX, endY-startY);
    cntxt.setLineDash([]);      //reset it back to solid style of the line
});
canvas.addEventListener("mouseup", (e) => {
    const pos = getMousePos(e);   // ← already correct, just make sure endX/Y are set
    endX = pos.x;
    endY = pos.y;
    isDrawing = false;
    const w = Math.abs(endX - startX);
    const h = Math.abs(endY - startY);
    if (w < 5 || h < 5) return;   // ← ignore accidental tiny clicks
    if (labelInput.value.trim() === "") {
        labelInput.style.border = "5px solid red";
        labelInput.placeholder = "Enter a label first!";
        setTimeout(() => {
            labelInput.style.border = "";
            labelInput.placeholder = "Enter Label name";
        }, 1000);
        return;
    }
    pendingBox = {
        x: Math.min(startX, endX),
        y: Math.min(startY, endY),
        width: w,
        height: h
    };
});
canvas.addEventListener("click", (e) => {
    const pos = getMousePos(e);   // ← was e.offsetX / e.offsetY
    const x = pos.x;
    const y = pos.y;
    selectedBoxIndex = boxes.findIndex(box =>
        x >= box.x &&
        x <= box.x + box.width &&
        y >= box.y &&
        y <= box.y + box.height
    );
    redrawCanvas();
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Delete" && selectedBoxIndex !== -1) {
        boxes.splice(selectedBoxIndex, 1);
        const labels = document.querySelectorAll(".label-item");
        if (labels[selectedBoxIndex]) {
            labels[selectedBoxIndex].remove();
        }
        selectedBoxIndex = -1;
        redrawCanvas();
    }
});
//to avoid any re-sizing problem
window.addEventListener("resize", () => {
    if (!img.src || !img.complete) return;
    const areaRect = carea.getBoundingClientRect();
    const w = areaRect.width * 0.95;
    const h = areaRect.height * 0.95;
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    redrawCanvas();
});


/* =============================== guide button ================================ */
guideBtn.addEventListener("click", () => {
    guideModal.style.display = "flex";   //display changes from none to flex and hence the pop-up appears
});
closeModal.addEventListener("click", () => {
    guideModal.style.display = "none";
});
closeGuide.addEventListener("click", () => {
    guideModal.style.display = "none";
});
/* click outside popup closes modal */
guideModal.addEventListener("click", (e) => {
    if(e.target === guideModal){
        guideModal.style.display = "none";
    }
});



/* ================= function for redrawing boxes================= */
function redrawCanvas(){
    cntxt.clearRect(0, 0, canvas.width, canvas.height);
    cntxt.drawImage(img, 0, 0, canvas.width, canvas.height);
    boxes.forEach( (b, i) => {
        if (i === selectedBoxIndex) {
            labelInput.style.border = "";
            labelInput.placeholder = "Enter Label name"
            cntxt.strokeStyle = "#eae861";
            cntxt.lineWidth = 3;
            cntxt.fillStyle = "#eae861";
        } else if (i === hoveredBoxIndex){
            labelInput.style.border = "";
            labelInput.placeholder = "Enter Label name"
            cntxt.strokeStyle = "#0e760a";
            cntxt.fillStyle = "#0e760a";
        } else {
            cntxt.strokeStyle = "#08CB00";
            cntxt.lineWidth = 2;
            cntxt.fillStyle = "#08CB00";
        }
        cntxt.strokeRect(b.x, b.y, b.width, b.height);
        cntxt.font = "16px Arial";
        cntxt.fillText(b.label, b.x, b.y - 3);
    });
}


/* ===========================label list============================= */
labelInput.addEventListener("keypress", (e) => {        //
    if (e.key === "Enter"){
        const label = labelInput.value.trim();
        if (label === "" || !pendingBox) return;
        pendingBox.label = label;   // attach label to the stored box
        boxes.push(pendingBox);     // save it permanently
        const item = document.createElement("div");
        item.className = "label-item";
        const labelText = document.createElement("span");
        labelText.textContent = label;
        item.boxRef = pendingBox;
        const removeBtn = document.createElement("span");
        removeBtn.textContent = "✕";
        removeBtn.className = "remove-label";
        item.appendChild(labelText);
        item.appendChild(removeBtn);
        // store which box this label belongs to
        item.dataset.boxRef = boxes.length - 1;
        labelList.appendChild(item);
        activeLabel = label;    // make label active
        document.querySelectorAll(".label-item")
            .forEach(el => el.classList.remove("active"));
        item.classList.add("active");
        labelInput.value = "";
        item.addEventListener("click", () => {
            selectedBoxIndex = boxes.indexOf(item.boxRef);   // select the box
            document.querySelectorAll(".label-item")
                .forEach(el => el.classList.remove("active"));
            item.classList.add("active");
            redrawCanvas();   // redraw so the box highlights
        });
        item.addEventListener("dblclick", () => {   //option to rename an already existing label
            const input = document.createElement("input");
            input.type = "text";
            input.value = labelText.textContent;
            item.replaceChild(input, labelText);
            input.focus();
            //save the new label
            input.addEventListener("keypress", (e) => {
                if (e.key === "Enter") {
                    const newLabel = input.value.trim();
                    if (!newLabel) return;
                    labelText.textContent = newLabel;
                    item.replaceChild(labelText, input);
                    // update the box label
                    const index = boxes.indexOf(item.boxRef);
                    if(index !== -1){
                        boxes[index].label = newLabel;
                    }
                    redrawCanvas();
                }
            });
        });
        removeBtn.addEventListener("click", (event) => {
            event.stopPropagation();
            const index = boxes.indexOf(item.boxRef);
            if(index !== -1){
                boxes.splice(index, 1);
            }
            item.remove();
            selectedBoxIndex = -1;
            redrawCanvas();
        });
        pendingBox = null;
        redrawCanvas();
    }
});


/* =======when export JSON button is clicked===================== */
exportBtn.addEventListener("click", exportAnn);     //using JSON because it generated datasets with complete information that are later helpful in training models

/* ============================exporting json annotations=============== */
function exportAnn(){
    const data = {
        image: imageUpload.files.length > 0 
        ? imageUpload.files[0].name 
        : "webcam-image",
        width: canvas.width,
        height: canvas.height,
        annotations: boxes.map(box => ({
            label: box.label,
            bbox: {
                x: box.x,
                y: box.y,
                width: box.width,
                height: box.height
            }
        }))
    };
    const json = JSON.stringify(data, null, 2); //formats it nicely
    downloadJSON(json);
}
function downloadJSON(content){
    const blob = new Blob([content], {type: "application/json"});   //blob is a file-like object in memory, with type as json
    const url = URL.createObjectURL(blob);  //creating a temporary URL so that browser can download the blob
    const a = document.createElement("a");  //creating <a></a> element for the link/download button
    a.href = url;
    a.download = "annotations.json";    //tells the browser to download it instead of opening
    a.click();      //clicks the link on its own
    URL.revokeObjectURL(url);       //deleting the temporary URL; freeing the memory
}

/* ==================== back button =======================*/
backBtn.addEventListener("click", () => {
    window.history.back();
});

/* ==================== clear button =======================*/
clearBtn.addEventListener("click", resetCanvas);
function resetCanvas(){
    boxes = [];
    pendingBox = null;
    selectedBoxIndex = -1;
    hoveredBoxIndex = -1;
    cntxt.clearRect(0,0,canvas.width,canvas.height);
    if(img.src){
        cntxt.drawImage(img,0,0,canvas.width,canvas.height);
    }
    labelList.innerHTML = "";
    labelInput.value = "";
}


