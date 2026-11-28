"""
User Management System
SQLite Database Configuration and Initialization
"""

import sqlite3
from pathlib import Path


# --------------------------------------------------
# 1. DATABASE LOCATION
# --------------------------------------------------

# Always store database.db beside this Python file.
# This avoids problems caused by changing the working directory.

BASE_DIR = Path(__file__).resolve().parent

DATABASE_PATH = BASE_DIR / "database.db"


# --------------------------------------------------
# 2. DATABASE CONNECTION
# --------------------------------------------------

def get_db_connection():
    """
    Create and return a SQLite database connection.
    Rows can be accessed using column names.
    """

    connection = sqlite3.connect(
        DATABASE_PATH,
        timeout=10
    )

    connection.row_factory = sqlite3.Row

    # Enable foreign key support.
    connection.execute("PRAGMA foreign_keys = ON")

    return connection


# --------------------------------------------------
# 3. DATABASE INITIALIZATION
# --------------------------------------------------

def init_db():
    """
    Create the users table and required database constraints.

    Running this function multiple times is safe:
    existing records will not be deleted.
    """

    connection = get_db_connection()

    try:

        # Create users table.
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS users (

                id INTEGER PRIMARY KEY AUTOINCREMENT,

                name TEXT NOT NULL
                    CHECK (length(trim(name)) > 0),

                email TEXT NOT NULL COLLATE NOCASE UNIQUE,

                role TEXT NOT NULL
                    CHECK (role IN ('Admin', 'Editor', 'Viewer')),

                registered_at TEXT NOT NULL
                    DEFAULT CURRENT_TIMESTAMP

            )
            """
        )


        # Enforce the one-Admin restriction.
        # Only one user can have the Admin role.

        connection.execute(
            """
            CREATE UNIQUE INDEX IF NOT EXISTS
            idx_users_single_admin
            ON users(role)
            WHERE role = 'Admin'
            """
        )


        # Create an index for user-name searches.

        connection.execute(
            """
            CREATE INDEX IF NOT EXISTS
            idx_users_name
            ON users(name COLLATE NOCASE)
            """
        )


        connection.commit()

        print("Database initialized successfully!")
        print(f"Database location: {DATABASE_PATH}")

    except sqlite3.Error:

        connection.rollback()
        raise

    finally:

        connection.close()


# --------------------------------------------------
# 4. RUN DATABASE INITIALIZATION
# --------------------------------------------------

if __name__ == "__main__":

    init_db()