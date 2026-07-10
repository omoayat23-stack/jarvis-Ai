import os
import sys
import logging
import threading
import cv2

# Optional packages for object detection or barcode parsing
try:
    from pyzbar import pyzbar
except ImportError:
    pyzbar = None

class Utils:
    @staticmethod
    def setup_logging():
        """Configures a comprehensive logging structure that outputs to both a local file and console."""
        os.makedirs("logs", exist_ok=True)
        log_file = os.path.join("logs", "jarvis.log")
        
        # Configure logging format
        log_formatter = logging.Formatter('%(asctime)s [%(levelname)s] (%(name)s): %(message)s')
        
        root_logger = logging.getLogger("JARVIS")
        root_logger.setLevel(logging.INFO)
        
        # File handler (with rotation/overwriting checks)
        file_handler = logging.FileHandler(log_file, mode="w", encoding="utf-8")
        file_handler.setFormatter(log_formatter)
        file_handler.setLevel(logging.DEBUG)
        
        # Console handler
        console_handler = logging.StreamHandler(sys.stdout)
        console_handler.setFormatter(log_formatter)
        console_handler.setLevel(logging.INFO)
        
        # Add handlers
        root_logger.addHandler(file_handler)
        root_logger.addHandler(console_handler)
        
        root_logger.info("JARVIS logger initialized successfully.")

class CameraManager:
    def __init__(self):
        self.logger = logging.getLogger("JARVIS.Camera")
        self.is_active = False
        self.cap = None
        self.feed_thread = None

    def capture_image(self, filename="captured_image.png"):
        """Instantly wakes up the default camera, captures one frame, and shuts down."""
        try:
            os.makedirs("captures", exist_ok=True)
            path = os.path.join("captures", filename)
            
            cap = cv2.VideoCapture(0)
            if not cap.isOpened():
                return False, "Failed to initialize camera device."
                
            # Allow camera to auto-expose
            for _ in range(5):
                cap.read()
                
            ret, frame = cap.read()
            cap.release()
            
            if ret:
                cv2.imwrite(path, frame)
                self.logger.info(f"Image captured and saved to {path}")
                return True, path
            return False, "Failed to capture image frame."
        except Exception as e:
            self.logger.error(f"Camera capture failed: {e}")
            return False, str(e)

    def scan_code(self):
        """Captures a frame and attempts to decode barcodes or QR codes."""
        if pyzbar is None:
            return False, "Barcode scanning libraries (pyzbar) are not installed on this machine."
            
        try:
            cap = cv2.VideoCapture(0)
            if not cap.isOpened():
                return False, "Could not open webcam."
                
            decoded_objs = []
            # Scan for up to 5 seconds
            for _ in range(30):
                ret, frame = cap.read()
                if not ret:
                    continue
                    
                decoded = pyzbar.decode(frame)
                if decoded:
                    decoded_objs = decoded
                    break
                    
            cap.release()
            
            if decoded_objs:
                data = decoded_objs[0].data.decode("utf-8")
                type_ = decoded_objs[0].type
                return True, {"data": data, "type": type_}
            return False, "No valid QR or barcode detected in scope."
        except Exception as e:
            self.logger.error(f"Code scanning error: {e}")
            return False, str(e)

    def detect_objects_and_faces(self, path):
        """Uses Haar Cascades as a local standard computer vision model for face detection."""
        try:
            img = cv2.imread(path)
            if img is None:
                return False, "Invalid image path."
                
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            
            # Load Haar Cascades standard files
            face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
            eye_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_eye.xml')
            
            faces = face_cascade.detectMultiScale(gray, 1.3, 5)
            
            # Annotating original image
            for (x,y,w,h) in faces:
                cv2.rectangle(img, (x,y), (x+w,y+h), (255,0,0), 2)
                roi_gray = gray[y:y+h, x:x+w]
                roi_color = img[y:y+h, x:x+w]
                eyes = eye_cascade.detectMultiScale(roi_gray)
                for (ex,ey,ew,eh) in eyes:
                    cv2.rectangle(roi_color, (0,255,0), (ex+ew,ey+eh), 2)
                    
            output_path = path.replace(".png", "_detected.png")
            cv2.imwrite(output_path, img)
            
            return True, {
                "face_count": len(faces),
                "saved_path": output_path
            }
        except Exception as e:
            self.logger.error(f"Face detection failed: {e}")
            return False, str(e)
