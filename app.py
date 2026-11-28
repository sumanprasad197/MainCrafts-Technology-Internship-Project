"""
User Management System
Flask Application and User Management Routes
"""

import os
import re
import sqlite3

from flask import (
    Flask,
    render_template,
    request,
    redirect,
    url_for,
    flash
)

from database import get_db_connection, init_db


# --------------------------------------------------
# 1. CREATE FLASK APPLICATION
# --------------------------------------------------

app = Flask(__name__)

app.config["SECRET_KEY"] = os.environ.get(
    "FLASK_SECRET_KEY",
    "local-development-only-change-before-deployment"
)


# --------------------------------------------------
# 2. INITIALIZE DATABASE
# --------------------------------------------------

init_db()

ALLOWED_ROLES = {"Admin", "Editor", "Viewer"}


# --------------------------------------------------
# 3. COMMON VALIDATION FUNCTION
# --------------------------------------------------

def validate_user_data(name, email, role):
    """
    Validate user details before database operations.
    Returns an error message or None.
    """

    if not name or not email or not role:
        return "Please complete all required fields."

    if len(name) > 100:
        return "Full name cannot exceed 100 characters."

    if len(email) > 254:
        return "Email address is too long."

    email_pattern = r"[^@\s]+@[^@\s]+\.[^@\s]+"

    if not re.fullmatch(email_pattern, email):
        return "Please enter a valid email address."

    if role not in ALLOWED_ROLES:
        return "Please select a valid user role."

    return None

# --------------------------------------------------
# 4. DASHBOARD ROUTE
# --------------------------------------------------

@app.route("/")
def home():

    connection = get_db_connection()

    try:

        stats = connection.execute(
            """
            SELECT
                COUNT(*) AS total_users,

                COALESCE(
                    SUM(CASE WHEN role = 'Editor' THEN 1 ELSE 0 END),
                    0
                ) AS total_editors,

                COALESCE(
                    SUM(CASE WHEN role = 'Viewer' THEN 1 ELSE 0 END),
                    0
                ) AS total_viewers

            FROM users
            """
        ).fetchone()

    finally:
        connection.close()

    return render_template(
        "dashboard.html",
        stats=stats
    )

# --------------------------------------------------
# 5. USERS PAGE ROUTE
# --------------------------------------------------

@app.route("/users")
def users_page():

    connection = get_db_connection()

    try:

        users = connection.execute(
            """
            SELECT
                id,
                name,
                email,
                role,
                registered_at
            FROM users
            ORDER BY id DESC
            """
        ).fetchall()

        admin_exists = connection.execute(
            """
            SELECT 1
            FROM users
            WHERE role = ?
            LIMIT 1
            """,
            ("Admin",)
        ).fetchone() is not None

    finally:
        connection.close()

    return render_template(
        "index.html",
        users=users,
        admin_exists=admin_exists
    )


# --------------------------------------------------
# 6. CREATE USER ROUTE
# --------------------------------------------------

@app.route("/users/create", methods=["POST"])
def create_user():

    name = request.form.get("name", "").strip()
    email = request.form.get("email", "").strip().lower()
    role = request.form.get("role", "").strip()

    validation_error = validate_user_data(name, email, role)

    if validation_error:
        flash(validation_error, "error")
        return redirect(url_for("users_page"))

    connection = get_db_connection()

    try:

        connection.execute(
            """
            INSERT INTO users (name, email, role)
            VALUES (?, ?, ?)
            """,
            (name, email, role)
        )

        connection.commit()

        flash(
            f"User '{name}' was added successfully.",
            "success"
        )

    except sqlite3.IntegrityError as error:

        connection.rollback()

        error_message = str(error)

        if "users.email" in error_message:
            flash(
                "This email address is already registered.",
                "error"
            )

        elif "users.role" in error_message:
            flash(
                "An Admin already exists. Only one Admin is allowed.",
                "error"
            )

        else:
            flash(
                "The user could not be added because a database "
                "constraint was violated.",
                "error"
            )

    finally:
        connection.close()

    return redirect(url_for("users_page"))


# --------------------------------------------------
# 7. UPDATE USER ROUTE
# --------------------------------------------------

@app.route("/users/<int:user_id>/update", methods=["POST"])
def update_user(user_id):

    name = request.form.get("name", "").strip()
    email = request.form.get("email", "").strip().lower()
    role = request.form.get("role", "").strip()

    # Validate submitted information.
    validation_error = validate_user_data(name, email, role)

    if validation_error:
        flash(validation_error, "error")
        return redirect(url_for("users_page"))

    connection = get_db_connection()

    try:

        # Check whether the requested user exists.
        existing_user = connection.execute(
            """
            SELECT id, name, role
            FROM users
            WHERE id = ?
            """,
            (user_id,)
        ).fetchone()

        if existing_user is None:

            flash("The requested user does not exist.", "error")

            return redirect(url_for("users_page"))


        # Update the existing record.
        # ID and registration date remain unchanged.

        connection.execute(
            """
            UPDATE users
            SET
                name = ?,
                email = ?,
                role = ?
            WHERE id = ?
            """,
            (name, email, role, user_id)
        )

        connection.commit()

        flash(
            f"User '{name}' was updated successfully.",
            "success"
        )


    except sqlite3.IntegrityError as error:

        connection.rollback()

        error_message = str(error)

        if "users.email" in error_message:

            flash(
                "This email address is already registered "
                "to another user.",
                "error"
            )

        elif "users.role" in error_message:

            flash(
                "An Admin already exists. Only one Admin is allowed.",
                "error"
            )

        else:

            flash(
                "The user could not be updated because a "
                "database constraint was violated.",
                "error"
            )


    finally:

        connection.close()

    return redirect(url_for("users_page"))

# --------------------------------------------------
# DELETE USER ROUTE
# --------------------------------------------------

@app.route("/users/<int:user_id>/delete", methods=["POST"])
def delete_user(user_id):

    connection = get_db_connection()

    try:

        # Check whether the user exists.
        existing_user = connection.execute(
            """
            SELECT id, name, role
            FROM users
            WHERE id = ?
            """,
            (user_id,)
        ).fetchone()

        if existing_user is None:

            flash(
                "The requested user does not exist.",
                "error"
            )

            return redirect(url_for("users_page"))


        # Store the name before deleting the record.
        deleted_name = existing_user["name"]

        # Delete the selected user.
        connection.execute(
            """
            DELETE FROM users
            WHERE id = ?
            """,
            (user_id,)
        )

        connection.commit()

        flash(
            f"User '{deleted_name}' was deleted successfully.",
            "success"
        )


    except sqlite3.Error:

        connection.rollback()

        flash(
            "The user could not be deleted. Please try again.",
            "error"
        )


    finally:

        connection.close()


    return redirect(url_for("users_page"))

# --------------------------------------------------
# 8. START APPLICATION
# --------------------------------------------------

if __name__ == "__main__":

    app.run(debug=True)