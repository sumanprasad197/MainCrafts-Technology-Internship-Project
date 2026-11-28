# User Management System 

A modern, responsive User Management System built using Python, Flask, SQLite, HTML, CSS and JavaScript.

The application provides a centralized interface for managing user records, assigning user roles, searching and sorting records, and viewing user statistics through a dashboard.

## Features

### 1. Dashboard
- Displays the total number of registered users.
- Displays the total number of Editors.
- Displays the total number of Viewers.
- Retrieves statistics dynamically from the SQLite database.

### 2. User Management (CRUD)
- **Create:** Register new users with a name, email address and role.
- **Read:** Display registered user records in a structured table.
- **Update:** Edit existing user details and roles.
- **Delete:** Remove user records through a confirmation dialog.

### 3. Role Management
Three user roles are supported:
- Admin
- Editor
- Viewer

Only one Admin account is permitted. A database-level constraint prevents multiple Admin records.

### 4. Search
- Search users by name or email address.
- Supports partial matches.
- Case-insensitive search.
- Displays a message when no matching records are found.

### 5. Sorting
Users can be sorted using five options:
- Default: Admin, Editor and Viewer priority, with newest IDs first within each role.
- Name: A–Z.
- Name: Z–A.
- ID: Low to High.
- ID: High to Low.

### 6. Filtering
Filter user records by:
- Admin
- Editor
- Viewer

An All Roles option restores the complete user list.

Search, sorting and filtering can be used together.

### 7. User Interface
- Responsive dashboard and navigation.
- Rounded cards and modal dialogs.
- Consistent red, black, white and grey colour palette.
- Responsive layouts for desktop, tablet and mobile screens.

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Application programming language |
| Flask | Backend web framework |
| SQLite | Database management |
| HTML5 | Page structure |
| CSS3 | Styling and responsive design |
| JavaScript | Interactive frontend functionality |
| Jinja2 | Dynamic HTML templating |

## Project Structure

```text
User-Management-System/
│
├── app.py
├── database.py
├── database.db
├── requirements.txt
├── README.md
├── .gitignore
│
├── templates/
│   ├── base.html
│   ├── dashboard.html
│   └── index.html
│
├── static/
│   ├── style.css
│   └── script.js
│
└── screenshots/
```

## Installation and Setup

### Prerequisites

- Python installed on your system.
- Git (optional, for version control).
- PyCharm or another Python-compatible IDE.

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with the actual repository URL.

Navigate into the project directory:

```bash
cd User-Management-System
```

### 2. Create a Virtual Environment

```bash
python -m venv .venv
```

### 3. Activate the Virtual Environment

For Windows:

```bash
.venv\Scripts\activate
```

### 4. Install Dependencies

```bash
python -m pip install -r requirements.txt
```

### 5. Run the Application

```bash
python app.py
```

### 6. Open the Application

Open your browser and visit:

```text
http://127.0.0.1:5000/
```

## Database

The application uses SQLite for persistent user record storage.

The database is initialized through `database.py`.

The application stores:
- User ID
- Full name
- Email address
- Role
- Registration date

Database operations use parameterized SQL queries.

A database-level uniqueness constraint ensures that only one Admin account can exist at a time.

## Screenshots

Application screenshots will be maintained in the `screenshots/` directory.

The final repository will include screenshots of:
- Dashboard
- Users page
- Add User dialog
- Edit User dialog
- Delete confirmation dialog
- Database records

## Dependency

The project currently uses:

```text
Flask==3.1.3
```

Install the dependency using:

```bash
python -m pip install -r requirements.txt
```

## Project Status

The main application features have been implemented, including CRUD operations, role management, dashboard statistics, search, sorting, filtering and responsive design.

Final documentation, project cleanup and repository preparation are part of the submission process.

## Author

**Developed as a Python Full Stack Web Development Internship Project by Suman Prasad Sahoo.**