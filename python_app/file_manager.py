import os
import shutil
import glob
import zipfile
import logging
from datetime import datetime

# Optional library imports for file formats
try:
    import PyPDF2
except ImportError:
    PyPDF2 = None

try:
    import docx
except ImportError:
    docx = None

class FileManager:
    def __init__(self):
        self.logger = logging.getLogger("JARVIS.FileManager")

    def search_files(self, directory, name=None, extension=None, min_size_kb=None, max_size_kb=None, date_after_str=None):
        """Searches files by name patterns, extension suffixes, size boundaries, or modification dates."""
        if not os.path.exists(directory):
            return []
            
        matches = []
        pattern = os.path.join(directory, "**", "*")
        for path in glob.iglob(pattern, recursive=True):
            if os.path.isdir(path):
                continue
                
            file_name = os.path.basename(path)
            stat = os.stat(path)
            size_kb = stat.st_size / 1024
            mtime = datetime.fromtimestamp(stat.st_mtime)

            # Check criteria
            if name and name.lower() not in file_name.lower():
                continue
            if extension and not file_name.lower().endswith(extension.lower()):
                continue
            if min_size_kb and size_kb < min_size_kb:
                continue
            if max_size_kb and size_kb > max_size_kb:
                continue
            if date_after_str:
                try:
                    date_after = datetime.strptime(date_after_str, "%Y-%m-%d")
                    if mtime < date_after:
                        continue
                except ValueError:
                    pass
                    
            matches.append({
                "path": path,
                "name": file_name,
                "size_kb": round(size_kb, 2),
                "modified": mtime.strftime("%Y-%m-%d %H:%M:%S")
            })
        return matches

    def read_document(self, path):
        """Extracts text content from TXT, CSV, PDF, or Word files."""
        if not os.path.exists(path):
            return f"Error: File at {path} does not exist."
            
        ext = os.path.splitext(path)[1].lower()
        
        try:
            if ext == ".txt":
                with open(path, "r", encoding="utf-8", errors="ignore") as f:
                    return f.read()
                    
            elif ext == ".csv":
                with open(path, "r", encoding="utf-8", errors="ignore") as f:
                    lines = f.readlines()
                    return "\n".join(lines[:100]) + ("\n... [Truncated CSV]" if len(lines) > 100 else "")
                    
            elif ext == ".pdf":
                if PyPDF2 is None:
                    return "Error: PyPDF2 is not installed. Unable to read PDF files."
                text = []
                with open(path, "rb") as f:
                    reader = PyPDF2.PdfReader(f)
                    for i in range(min(50, len(reader.pages))): # Cap at 50 pages for safety
                        text.append(reader.pages[i].extract_text() or "")
                return "\n".join(text)
                
            elif ext == ".docx":
                if docx is None:
                    return "Error: python-docx is not installed. Unable to read Word files."
                doc = docx.Document(path)
                return "\n".join([p.text for p in doc.paragraphs])
                
            else:
                return f"Unsupported file type '{ext}'."
        except Exception as e:
            self.logger.error(f"Error reading file {path}: {e}")
            return f"Failed to parse document: {e}"

    def create_folder(self, folder_path):
        """Creates directory paths."""
        try:
            os.makedirs(folder_path, exist_ok=True)
            return True, f"Created directory '{folder_path}' successfully."
        except Exception as e:
            self.logger.error(f"Folder creation failed: {e}")
            return False, f"Could not create folder: {e}"

    def delete_file(self, file_path):
        """Deletes files securely."""
        try:
            if os.path.isdir(file_path):
                shutil.rmtree(file_path)
                return True, f"Deleted directory '{file_path}'."
            else:
                os.remove(file_path)
                return True, f"Deleted file '{file_path}'."
        except Exception as e:
            self.logger.error(f"Deletion failed: {e}")
            return False, f"Deletion failed: {e}"

    def move_file(self, src, dst):
        """Moves or renames files or directories."""
        try:
            shutil.move(src, dst)
            return True, f"Moved from {src} to {dst}."
        except Exception as e:
            self.logger.error(f"Move failed: {e}")
            return False, f"Failed to move file: {e}"

    def copy_file(self, src, dst):
        """Copies files or directories."""
        try:
            if os.path.isdir(src):
                shutil.copytree(src, dst)
            else:
                shutil.copy2(src, dst)
            return True, f"Copied from {src} to {dst}."
        except Exception as e:
            self.logger.error(f"Copy failed: {e}")
            return False, f"Failed to copy: {e}"

    def compress_folder(self, folder_path, zip_name):
        """Creates a ZIP archive of a folder."""
        try:
            shutil.make_archive(zip_name, 'zip', folder_path)
            return True, f"Compressed folder into '{zip_name}.zip'."
        except Exception as e:
            self.logger.error(f"Compression failed: {e}")
            return False, f"Compression failed: {e}"

    def extract_zip(self, zip_path, extract_to):
        """Extracts files from a ZIP archive."""
        try:
            with zipfile.ZipFile(zip_path, 'r') as zip_ref:
                zip_ref.extractall(extract_to)
            return True, f"Extracted '{zip_path}' into '{extract_to}'."
        except Exception as e:
            self.logger.error(f"Unzipping failed: {e}")
            return False, f"Extraction failed: {e}"

    def organize_folder(self, directory):
        """Scans a directory and moves files into categorized folders based on their extensions."""
        if not os.path.exists(directory):
            return False, "Target directory does not exist."
            
        extensions_map = {
            "Images": [".jpg", ".jpeg", ".png", ".gif", ".bmp", ".svg"],
            "Documents": [".pdf", ".docx", ".doc", ".txt", ".csv", ".xlsx", ".pptx", ".md"],
            "Audio": [".mp3", ".wav", ".aac", ".flac", ".ogg", ".m4a"],
            "Video": [".mp4", ".mkv", ".avi", ".mov", ".flv", ".wmv"],
            "Archives": [".zip", ".rar", ".7z", ".tar", ".gz"],
            "Executables": [".exe", ".msi", ".bat", ".sh"]
        }
        
        try:
            count = 0
            for item in os.listdir(directory):
                item_path = os.path.join(directory, item)
                if os.path.isdir(item_path):
                    continue
                    
                ext = os.path.splitext(item)[1].lower()
                moved = False
                
                for folder_name, ext_list in extensions_map.items():
                    if ext in ext_list:
                        target_dir = os.path.join(directory, folder_name)
                        os.makedirs(target_dir, exist_ok=True)
                        shutil.move(item_path, os.path.join(target_dir, item))
                        count += 1
                        moved = True
                        break
                
                # Move unknown extensions into 'Others'
                if not moved:
                    others_dir = os.path.join(directory, "Others")
                    os.makedirs(others_dir, exist_ok=True)
                    shutil.move(item_path, os.path.join(others_dir, item))
                    count += 1
            return True, f"Organized {count} files in '{directory}'."
        except Exception as e:
            self.logger.error(f"Organization failed: {e}")
            return False, f"Failed to organize: {e}"
