import sqlite3
import os
import logging
from datetime import datetime

DB_FILE = "jarvis_memory.db"

class MemoryManager:
    def __init__(self):
        self.logger = logging.getLogger("JARVIS.Memory")
        self.conn = self._initialize_db()

    def _initialize_db(self):
        """Creates SQLite tables if they do not exist."""
        try:
            conn = sqlite3.connect(DB_FILE, check_same_thread=False)
            cursor = conn.cursor()
            
            # Conversations table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS conversation_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    sender TEXT,
                    message TEXT,
                    timestamp TEXT
                )
            """)

            # User profile/preferences key-value store
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS user_profile (
                    key TEXT PRIMARY KEY,
                    value TEXT
                )
            """)

            # Custom commands mappings
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS custom_commands (
                    phrase TEXT PRIMARY KEY,
                    action_type TEXT,
                    parameter TEXT
                )
            """)

            conn.commit()
            
            # Seed default profile parameters if empty
            cursor.execute("SELECT COUNT(*) FROM user_profile")
            if cursor.fetchone()[0] == 0:
                self.save_profile_value(conn, "user_name", "Sir")
                self.save_profile_value(conn, "favorite_apps", "Chrome, Notepad, VS Code")
                self.save_profile_value(conn, "frequent_folders", "Downloads, Documents")
            
            return conn
        except Exception as e:
            self.logger.critical(f"SQLite initialization failed: {e}")
            raise e

    def save_profile_value(self, conn, key, val):
        """Helper to save to profile during initialization."""
        cursor = conn.cursor()
        cursor.execute("INSERT OR REPLACE INTO user_profile (key, value) VALUES (?, ?)", (key, val))
        conn.commit()

    def get_user_name(self):
        """Retrieves user name from memory."""
        cursor = self.conn.cursor()
        cursor.execute("SELECT value FROM user_profile WHERE key = 'user_name'")
        res = cursor.fetchone()
        return res[0] if res else "Sir"

    def set_user_name(self, name):
        """Sets the user name."""
        cursor = self.conn.cursor()
        cursor.execute("INSERT OR REPLACE INTO user_profile (key, value) VALUES (?, ?)", ("user_name", name))
        self.conn.commit()

    def add_chat_message(self, sender, message):
        """Saves a message in the chat history."""
        try:
            cursor = self.conn.cursor()
            now = datetime.now().isoformat()
            cursor.execute(
                "INSERT INTO conversation_history (sender, message, timestamp) VALUES (?, ?, ?)",
                (sender, message, now)
            )
            self.conn.commit()
        except Exception as e:
            self.logger.error(f"Error saving chat message: {e}")

    def get_chat_history(self, limit=50):
        """Fetches last N chat messages."""
        try:
            cursor = self.conn.cursor()
            cursor.execute(
                "SELECT sender, message, timestamp FROM conversation_history ORDER BY id DESC LIMIT ?",
                (limit,)
            )
            rows = cursor.fetchall()
            # Return in chronological order
            return [{"sender": r[0], "message": r[1], "timestamp": r[2]} for r in reversed(rows)]
        except Exception as e:
            self.logger.error(f"Error fetching chat history: {e}")
            return []

    def search_history(self, query):
        """Searches conversation logs for matching queries."""
        try:
            cursor = self.conn.cursor()
            cursor.execute(
                "SELECT sender, message, timestamp FROM conversation_history WHERE message LIKE ? ORDER BY id DESC",
                (f"%{query}%",)
            )
            rows = cursor.fetchall()
            return [{"sender": r[0], "message": r[1], "timestamp": r[2]} for r in rows]
        except Exception as e:
            self.logger.error(f"Error searching chat history: {e}")
            return []

    def clear_history(self):
        """Clears chat logs."""
        try:
            cursor = self.conn.cursor()
            cursor.execute("DELETE FROM conversation_history")
            self.conn.commit()
        except Exception as e:
            self.logger.error(f"Error clearing chat history: {e}")

    def get_custom_commands(self):
        """Fetches custom user voice mappings."""
        cursor = self.conn.cursor()
        cursor.execute("SELECT phrase, action_type, parameter FROM custom_commands")
        return {r[0]: {"action_type": r[1], "parameter": r[2]} for r in cursor.fetchall()}

    def add_custom_command(self, phrase, action_type, parameter):
        """Registers a custom hotkey or voice shortcut."""
        cursor = self.conn.cursor()
        cursor.execute(
            "INSERT OR REPLACE INTO custom_commands (phrase, action_type, parameter) VALUES (?, ?, ?)",
            (phrase.lower().strip(), action_type, parameter)
        )
        self.conn.commit()

    def remove_custom_command(self, phrase):
        """Deletes a custom shortcut."""
        cursor = self.conn.cursor()
        cursor.execute("DELETE FROM custom_commands WHERE phrase = ?", (phrase.lower().strip(),))
        self.conn.commit()

    def close(self):
        """Closes SQLite connection."""
        if self.conn:
            self.conn.close()
