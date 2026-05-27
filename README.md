## Labelo – Image Annotation Tool
Labelo is a lightweight web-based image annotation tool built using HTML, CSS, and JavaScript.
It allows users to upload images or capture images using a webcam, draw bounding boxes, assign labels, and export annotations in JSON format for computer vision and machine learning datasets.

# Features
    1. Upload images for annotation
    2. Webcam image capture support
    3. Draw bounding boxes on images
    4. Add, rename, and delete labels
    5. Hover and selection highlighting for annotations
    6. Export annotations in structured JSON format
    7. Clean and responsive dark-themed UI
    8. Interactive label sidebar management

# Tech Stack
HTML5
CSS3
JavaScript (Vanilla JS)
Canvas API
LocalStorage

# Project Structure
Labelo/
│
├── frontend/
│   ├── index.html
│   ├── upload.html
│   ├── webcam.html
│   ├── annotatePG.html
│   │
│   ├── script_1.js
│   ├── script_2.js
│   ├── script_3.js
│   │
│   ├── style.css
│   ├── stylev1.css
│   └── stylev2.css
│
├── images/
│
└── README.md

# How It Works
--- Image Upload Workflow ---
Upload an image
Draw a bounding box around an object
Enter a label name
Press Enter to save annotation
Export annotations as JSON
Webcam Workflow
Open webcam page
Capture image
Redirect to annotation workspace
Annotate captured image
Export dataset annotations
Annotation Format

# Sample exported JSON:
{
  "image": "sample.jpg",
  "width": 1280,
  "height": 720,
  "annotations": [
    {
      "label": "car",
      "bbox": {
        "x": 120,
        "y": 85,
        "width": 340,
        "height": 210
      }
    }
  ]
}

# Key Functionalities
    1. Canvas-based bounding box drawing
    2. Dynamic annotation rendering
    3. Hover and selection states
    4. Label synchronization with annotations
    5. Annotation deletion and renaming
    6. Temporary image transfer using LocalStorage

# Future Improvements
    1. Resize and drag existing boxes
    2. Zoom and pan support
    3. User authentication
    4. Backend integration (Flask/FastAPI)
    5. Dataset storage and management
    6. YOLO / COCO export support

# Learning Outcomes
This project helped in understanding:
    1. Canvas API and coordinate systems
    2. DOM manipulation
    3. Event handling in JavaScript
    4. Image rendering and scaling
    5. State management
    6. JSON dataset generation
    7. UI/UX design principles

# Author
Dishari Paul, 
B.Tech CSE Student
