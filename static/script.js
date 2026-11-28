
/* ============================================================
   USER MANAGEMENT SYSTEM
   Navigation + CRUD + Search + Sort + Filter
   ============================================================ */

document.addEventListener("DOMContentLoaded", function () {

    /* ========================================================
       1. SIDEBAR NAVIGATION
       ======================================================== */

    const currentPath =
        window.location.pathname.replace(/\/+$/, "") || "/";

    document.querySelectorAll(".nav-link[data-route]").forEach(
        function (link) {

            const targetPath =
                link.dataset.route.replace(/\/+$/, "") || "/";

            const isActive =
                currentPath === targetPath ||
                (
                    targetPath !== "/" &&
                    currentPath.startsWith(targetPath + "/")
                );

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }

        }
    );


    /* ========================================================
       2. MODAL ELEMENTS AND GLOBAL STATE
       ======================================================== */

    const addModal = document.getElementById("add-user-modal");
    const editModal = document.getElementById("edit-user-modal");
    const deleteModal = document.getElementById("delete-user-modal");

    const addForm = document.getElementById("add-user-form");
    const editForm = document.getElementById("edit-user-form");
    const deleteForm = document.getElementById("delete-user-form");

    const addButton = document.getElementById("open-add-user");

    let activeModal = null;
    let previousFocusedElement = null;
    let previousBodyOverflow = "";


    /* ========================================================
       3. COMMON MODAL CONTROLS
       ======================================================== */

    function closeAllDropdowns(modal) {

        if (!modal) return;

        modal.querySelectorAll(".role-select-trigger").forEach(
            function (trigger) {
                trigger.setAttribute("aria-expanded", "false");
            }
        );

        modal.querySelectorAll(".role-options").forEach(
            function (menu) {
                menu.hidden = true;
            }
        );

        modal.querySelectorAll(".role-group").forEach(
            function (group) {
                group.classList.remove("is-open");
            }
        );

    }


    function openModal(modal, focusTarget) {

        if (!modal) return;

        if (activeModal && activeModal !== modal) {
            closeModal(activeModal, false);
        }

        previousFocusedElement = document.activeElement;
        previousBodyOverflow = document.body.style.overflow;

        activeModal = modal;

        modal.hidden = false;

        document.body.style.overflow = "hidden";

        if (focusTarget) {
            focusTarget.focus();
        }

    }


    function closeModal(modal, restoreFocus = true) {

        if (!modal) return;

        const wasActive = activeModal === modal;

        closeAllDropdowns(modal);

        modal.hidden = true;

        if (wasActive) {

            activeModal = null;

            document.body.style.overflow = previousBodyOverflow;

            if (
                restoreFocus &&
                previousFocusedElement &&
                typeof previousFocusedElement.focus === "function"
            ) {
                previousFocusedElement.focus();
            }

        }

    }


    function connectModalClose(modal, closeId, cancelId) {

        if (!modal) return;

        const closeButton = document.getElementById(closeId);
        const cancelButton = document.getElementById(cancelId);

        if (closeButton) {
            closeButton.addEventListener("click", function () {
                closeModal(modal);
            });
        }

        if (cancelButton) {
            cancelButton.addEventListener("click", function () {
                closeModal(modal);
            });
        }

        // Clicking the backdrop closes the modal.
        modal.addEventListener("click", function (event) {

            if (event.target === modal) {
                closeModal(modal);
            }

        });

    }


    /* ========================================================
       4. ROLE DROPDOWN CONTROLLER
       ======================================================== */

    function initializeRoleDropdown(modal, prefix) {

        if (!modal) return null;

        const group = modal.querySelector(".role-group");

        if (!group) return null;

        const trigger = group.querySelector(".role-select-trigger");
        const menu = group.querySelector(".role-options");

        const selectedText = document.getElementById(
            prefix === "add" ? "selected-role" : "edit-selected-role"
        );

        const hiddenInput = document.getElementById(
            prefix === "add"
                ? "selected-role-value"
                : "edit-selected-role-value"
        );

        if (!trigger || !menu || !selectedText || !hiddenInput) {
            return null;
        }

        const options = Array.from(
            menu.querySelectorAll(".role-option")
        );

        const note = group.querySelector(".role-note");
        const originalNote = note ? note.textContent.trim() : "";


        function availableOptions() {

            return options.filter(function (option) {

                return !option.disabled &&
                    option.getAttribute("aria-disabled") !== "true";

            });

        }


        function closeDropdown(returnFocus = true) {

            menu.hidden = true;

            trigger.setAttribute("aria-expanded", "false");

            group.classList.remove("is-open");

            if (returnFocus) {
                trigger.focus();
            }

        }


        function openDropdown(focusFirst = true) {

            menu.hidden = false;

            trigger.setAttribute("aria-expanded", "true");

            group.classList.add("is-open");

            if (focusFirst) {

                const available = availableOptions();

                const selected = options.find(function (option) {

                    return (
                        option.dataset.role === hiddenInput.value &&
                        !option.disabled
                    );

                });

                const target = selected || available[0];

                if (target) target.focus();

            }

        }


        function reset() {

            hiddenInput.value = "";

            selectedText.textContent = "Select a role";

            options.forEach(function (option) {
                option.setAttribute("aria-selected", "false");
            });

            if (note) {
                note.textContent = originalNote;
                note.style.color = "";
            }

        }


        function setRole(role) {

            const option = options.find(function (item) {
                return item.dataset.role === role;
            });

            if (!option) return;

            // Allows the existing Admin to retain their role
            // when opening the Edit User modal.

            hiddenInput.value = role;

            selectedText.textContent = role;

            options.forEach(function (item) {

                item.setAttribute(
                    "aria-selected",
                    item === option ? "true" : "false"
                );

            });

            if (note) {
                note.textContent = originalNote;
                note.style.color = "";
            }

            closeDropdown();

        }


        function selectRole(option) {

            if (option.disabled) return;

            if (option.getAttribute("aria-disabled") === "true") {
                return;
            }

            setRole(option.dataset.role);

        }


        function setAdminAvailability(adminExists) {

            const adminOption = options.find(function (option) {
                return option.dataset.role === "Admin";
            });

            if (!adminOption) return;

            const status = adminOption.querySelector(".role-status");

            adminOption.disabled = adminExists;

            adminOption.setAttribute(
                "aria-disabled",
                adminExists ? "true" : "false"
            );

            adminOption.classList.toggle(
                "admin-unavailable",
                adminExists
            );

            adminOption.classList.toggle(
                "admin-available",
                !adminExists
            );

            if (status) {

                status.textContent = adminExists
                    ? "Already assigned"
                    : "Ready to assign";

                status.classList.toggle(
                    "already-assigned",
                    adminExists
                );

                status.classList.toggle(
                    "ready-to-assign",
                    !adminExists
                );

            }

        }


        // Trigger click

        trigger.addEventListener("click", function () {

            const isOpen =
                trigger.getAttribute("aria-expanded") === "true";

            if (isOpen) {
                closeDropdown();
            } else {
                openDropdown();
            }

        });


        // Role selection and keyboard navigation

        options.forEach(function (option) {

            option.addEventListener("click", function () {
                selectRole(option);
            });


            option.addEventListener("keydown", function (event) {

                const available = availableOptions();

                const currentIndex = available.indexOf(option);

                let nextIndex = currentIndex;

                switch (event.key) {

                    case "ArrowDown":

                        event.preventDefault();

                        nextIndex =
                            (currentIndex + 1) % available.length;

                        available[nextIndex].focus();

                        break;

                    case "ArrowUp":

                        event.preventDefault();

                        nextIndex =
                            (currentIndex - 1 + available.length)
                            % available.length;

                        available[nextIndex].focus();

                        break;

                    case "Home":

                        event.preventDefault();
                        available[0].focus();

                        break;

                    case "End":

                        event.preventDefault();
                        available[available.length - 1].focus();

                        break;

                    case "Enter":
                    case " ":

                        event.preventDefault();
                        selectRole(option);

                        break;

                    case "Escape":

                        event.preventDefault();
                        event.stopPropagation();
                        closeDropdown();

                        break;

                }

            });

        });


        // Keyboard access from selector

        trigger.addEventListener("keydown", function (event) {

            if (
                event.key === "ArrowDown" ||
                event.key === "ArrowUp"
            ) {

                event.preventDefault();

                openDropdown();

                if (event.key === "ArrowUp") {

                    const available = availableOptions();

                    if (available.length) {
                        available[available.length - 1].focus();
                    }

                }

            }

        });


        // Click outside dropdown

        document.addEventListener("click", function (event) {

            const isOpen =
                trigger.getAttribute("aria-expanded") === "true";

            if (isOpen && !group.contains(event.target)) {
                closeDropdown(false);
            }

        });


        return {
            reset: reset,
            setRole: setRole,
            setAdminAvailability: setAdminAvailability,
            close: closeDropdown,

            hasValue: function () {
                return hiddenInput.value !== "";
            },

            showError: function () {

                if (note) {
                    note.textContent = "Please select a role.";
                    note.style.color = "var(--color-red)";
                }

                trigger.focus();
                openDropdown(false);

            }
        };

    }


    /* ========================================================
       5. INITIALIZE ROLE DROPDOWNS
       ======================================================== */

    const addDropdown =
        initializeRoleDropdown(addModal, "add");

    const editDropdown =
        initializeRoleDropdown(editModal, "edit");


    /* ========================================================
       6. ADD USER MODAL
       ======================================================== */

    function resetAddForm() {

        if (!addForm || !addDropdown) return;

        addForm.reset();

        addDropdown.reset();

    }


    if (addButton && addModal) {

        addButton.addEventListener("click", function () {

            resetAddForm();

            openModal(
                addModal,
                document.getElementById("full-name")
            );

        });

    }


    connectModalClose(
        addModal,
        "close-add-user",
        "cancel-add-user"
    );


    /* ========================================================
       7. EDIT USER MODAL
       ======================================================== */

    function refreshEditAdminState() {

        const editButtons = document.querySelectorAll(
            ".edit-user-button"
        );

        const adminExists = Array.from(editButtons).some(
            function (button) {
                return button.dataset.userRole === "Admin";
            }
        );

        if (editDropdown) {
            editDropdown.setAdminAvailability(adminExists);
        }

    }


    if (editModal && editForm) {

        const editName =
            document.getElementById("edit-full-name");

        const editEmail =
            document.getElementById("edit-email-address");


        document.querySelectorAll(".edit-user-button").forEach(
            function (button) {

                button.addEventListener("click", function () {

                    const userId = button.dataset.userId;
                    const userName = button.dataset.userName;
                    const userEmail = button.dataset.userEmail;
                    const userRole = button.dataset.userRole;


                    // Set the correct update endpoint.

                    editForm.action =
                        `/users/${encodeURIComponent(userId)}/update`;


                    // Populate existing user details.

                    editName.value = userName;
                    editEmail.value = userEmail;


                    // Reflect current Admin availability.

                    refreshEditAdminState();

                    // Preserve the existing user's selected role.

                    editDropdown.reset();
                    editDropdown.setRole(userRole);


                    openModal(editModal, editName);

                });

            }
        );

    }


    connectModalClose(
        editModal,
        "close-edit-user",
        "cancel-edit-user"
    );


    /* ========================================================
       8. DELETE USER MODAL
       ======================================================== */

    const deleteName =
        document.getElementById("delete-user-name");

    const deleteEmail =
        document.getElementById("delete-user-email");

    const deleteButtons = document.querySelectorAll(
        ".delete-user-button"
    );

    if (deleteModal && deleteForm) {

        const confirmButton =
            document.getElementById("confirm-delete-user");

        deleteButtons.forEach(function (button) {

            button.addEventListener("click", function () {

                const userId = button.dataset.userId;
                const userName = button.dataset.userName;
                const userEmail = button.dataset.userEmail;


                // Populate the confirmation dialog safely.

                deleteName.textContent = userName;
                deleteEmail.textContent = userEmail;


                // Configure the correct POST endpoint.

                deleteForm.action =
                    `/users/${encodeURIComponent(userId)}/delete`;


                // Open confirmation modal.

                const cancelButton =
                    document.getElementById("cancel-delete-user");

                openModal(deleteModal, cancelButton);

            });

        });


        // Close and Cancel buttons.

        connectModalClose(
            deleteModal,
            "close-delete-user",
            "cancel-delete-user"
        );


        // Prevent accidental double-click submissions.

        deleteForm.addEventListener("submit", function () {

            confirmButton.disabled = true;
            confirmButton.textContent = "Deleting...";

        });

    }


    /* ========================================================
       9. ROLE VALIDATION BEFORE FORM SUBMISSION
       ======================================================== */

    function setupRoleValidation(form, dropdown) {

        if (!form || !dropdown) return;

        form.addEventListener("submit", function (event) {

            if (!dropdown.hasValue()) {

                event.preventDefault();

                dropdown.showError();

            }

        });

    }


    setupRoleValidation(addForm, addDropdown);
    setupRoleValidation(editForm, editDropdown);


    /* ========================================================
       10. MODAL KEYBOARD ACCESSIBILITY
       ======================================================== */

    document.addEventListener("keydown", function (event) {

        if (!activeModal) return;


        // Escape closes a role dropdown first, then the modal.

        if (event.key === "Escape") {

            const openTrigger = activeModal.querySelector(
                '.role-select-trigger[aria-expanded="true"]'
            );

            if (openTrigger) {

                event.stopPropagation();
                openTrigger.click();

            } else {

                closeModal(activeModal);

            }

            return;

        }


        // Keep keyboard focus inside the active modal.

        if (event.key === "Tab") {

            const dialog =
                activeModal.querySelector(".modal-dialog");

            const focusable = Array.from(
                dialog.querySelectorAll(
                    'button:not(:disabled), ' +
                    'input:not(:disabled):not([type="hidden"]), ' +
                    'a[href], ' +
                    '[tabindex]:not([tabindex="-1"])'
                )
            ).filter(function (element) {

                return element.getClientRects().length > 0;

            });

            if (!focusable.length) {

                event.preventDefault();
                dialog.focus();

                return;

            }

            const first = focusable[0];
            const last = focusable[focusable.length - 1];


            if (
                event.shiftKey &&
                document.activeElement === first
            ) {

                event.preventDefault();
                last.focus();

            } else if (
                !event.shiftKey &&
                document.activeElement === last
            ) {

                event.preventDefault();
                first.focus();

            }

        }

    });


    /* ========================================================
       11. SEARCH, SORT AND FILTER ELEMENTS
       ======================================================== */

    const searchInput = document.getElementById("user-search");

    const userTable = document.querySelector(".user-table");

    const sortTrigger = document.getElementById("sort-trigger");
    const filterTrigger = document.getElementById("filter-trigger");

    const sortDropdown = document.getElementById("sort-dropdown");
    const filterDropdown = document.getElementById("filter-dropdown");

    const sortMenu = document.getElementById("sort-menu");
    const filterMenu = document.getElementById("filter-menu");

    const sortOptions = document.querySelectorAll(
        "[data-sort-value]"
    );

    const filterOptions = document.querySelectorAll(
        "[data-filter-role]"
    );

    let currentSort = "default";
    let currentFilter = "all";


    /* ========================================================
       12. TOOLBAR DROPDOWN CONTROLLER
       ======================================================== */

    function closeToolbarDropdown(trigger, menu) {

        if (!trigger || !menu) return;

        menu.hidden = true;

        trigger.setAttribute("aria-expanded", "false");

    }


    function openToolbarDropdown(trigger, menu, otherTrigger, otherMenu) {

        if (!trigger || !menu) return;

        closeToolbarDropdown(otherTrigger, otherMenu);

        menu.hidden = false;

        trigger.setAttribute("aria-expanded", "true");

    }


    function initializeToolbarDropdown(
        trigger,
        menu,
        container,
        otherTrigger,
        otherMenu
    ) {

        if (!trigger || !menu || !container) return;

        trigger.addEventListener("click", function () {

            const isOpen =
                trigger.getAttribute("aria-expanded") === "true";

            if (isOpen) {

                closeToolbarDropdown(trigger, menu);

            } else {

                openToolbarDropdown(
                    trigger,
                    menu,
                    otherTrigger,
                    otherMenu
                );

            }

        });


        // Close when clicking outside the dropdown.

        document.addEventListener("click", function (event) {

            const isOpen =
                trigger.getAttribute("aria-expanded") === "true";

            if (isOpen && !container.contains(event.target)) {
                closeToolbarDropdown(trigger, menu);
            }

        });


        // Escape closes the dropdown.

        trigger.addEventListener("keydown", function (event) {

            if (event.key === "Escape") {

                closeToolbarDropdown(trigger, menu);

                trigger.focus();

            }

        });


        menu.addEventListener("keydown", function (event) {

            if (event.key === "Escape") {

                event.preventDefault();

                closeToolbarDropdown(trigger, menu);

                trigger.focus();

            }

        });

    }


    initializeToolbarDropdown(
        sortTrigger,
        sortMenu,
        sortDropdown,
        filterTrigger,
        filterMenu
    );

    initializeToolbarDropdown(
        filterTrigger,
        filterMenu,
        filterDropdown,
        sortTrigger,
        sortMenu
    );


    /* ========================================================
       13. COLLECT USER TABLE ROWS
       ======================================================== */

    let userRows = [];
    let noResultsRow = null;

    const tableBody = userTable
        ? userTable.querySelector("tbody")
        : null;


    if (tableBody) {

        userRows = Array.from(
            tableBody.querySelectorAll("tr[data-user-row]")
        );

    }


    // Cache each user's details for faster searching and sorting.

    const userData = userRows.map(function (row) {

        const displayedId =
            row.cells[0]?.textContent.trim() || "";

        const idNumber = Number(
            displayedId.replace(/\D/g, "")
        );

        const name =
            row.cells[1]?.textContent.trim() || "";

        const email =
            row.cells[2]?.textContent.trim() || "";

        const role =
            row.cells[3]?.querySelector(".role-label")
                ?.textContent.trim() || "";

        return {
            row: row,
            id: Number.isFinite(idNumber) ? idNumber : 0,
            name: name,
            email: email,
            role: role
        };

    });


    const nameCollator = new Intl.Collator(undefined, {
        sensitivity: "base",
        numeric: true
    });


    /* ========================================================
       14. CREATE NO-RESULTS MESSAGE
       ======================================================== */

    if (userRows.length > 0 && tableBody) {

        noResultsRow = document.createElement("tr");

        noResultsRow.hidden = true;

        const noResultsCell = document.createElement("td");

        noResultsCell.colSpan = 6;

        const emptyState = document.createElement("div");

        emptyState.className = "empty-state";

        const emptyTitle = document.createElement("p");

        emptyTitle.className = "empty-state-title";

        emptyTitle.textContent = "No matching users found";

        const emptyDescription = document.createElement("p");

        emptyDescription.className = "empty-state-description";

        emptyDescription.textContent =
            "Try a different search or role filter.";

        emptyState.appendChild(emptyTitle);

        emptyState.appendChild(emptyDescription);

        noResultsCell.appendChild(emptyState);

        noResultsRow.appendChild(noResultsCell);

        tableBody.appendChild(noResultsRow);

    }


    /* ========================================================
       15. SORTING LOGIC
       ======================================================== */

    function compareUsers(first, second) {

        const idAscending = first.id - second.id;

        switch (currentSort) {

            case "default": {

                const rolePriority = {
                    "Admin": 1,
                    "Editor": 2,
                    "Viewer": 3
                };

                const firstPriority =
                    rolePriority[first.role] || 99;

                const secondPriority =
                    rolePriority[second.role] || 99;

                // Admin first, then Editor, then Viewer.
                if (firstPriority !== secondPriority) {
                    return firstPriority - secondPriority;
                }

                // Newest ID first within each role.
                return second.id - first.id;
            }


            case "name-asc": {

                const result = nameCollator.compare(
                    first.name,
                    second.name
                );

                return result || idAscending;
            }


            case "name-desc": {

                const result = nameCollator.compare(
                    second.name,
                    first.name
                );

                return result || idAscending;
            }


            case "id-asc":

                return idAscending;


            case "id-desc":

                return second.id - first.id;


            default:

                return second.id - first.id;

        }

    }


    /* ========================================================
       16. SEARCH AND ROLE FILTERING LOGIC
       ======================================================== */

    function userMatchesSearch(user, searchTerm) {

        if (!searchTerm) return true;

        const name = user.name.toLowerCase();

        const email = user.email.toLowerCase();

        return (
            name.includes(searchTerm) ||
            email.includes(searchTerm)
        );

    }


    function userMatchesRole(user) {

        if (currentFilter === "all") {
            return true;
        }

        return user.role === currentFilter;

    }


    /* ========================================================
       17. APPLY SEARCH, SORT AND FILTER TOGETHER
       ======================================================== */

    function applyUserView() {

        if (!tableBody || userRows.length === 0) {
            return;
        }

        const searchTerm = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";


        // First sort all user records.

        const sortedUsers = [...userData].sort(compareUsers);


        // Reorder the actual table rows.

        sortedUsers.forEach(function (user) {

            tableBody.insertBefore(
                user.row,
                noResultsRow
            );

        });


        // Then apply search and role filtering.

        let visibleUsers = 0;

        sortedUsers.forEach(function (user) {

            const matchesSearch =
                userMatchesSearch(user, searchTerm);

            const matchesRole =
                userMatchesRole(user);

            const shouldDisplay =
                matchesSearch && matchesRole;

            user.row.hidden = !shouldDisplay;

            if (shouldDisplay) {
                visibleUsers++;
            }

        });


        // Show the no-results message when nothing matches.

        if (noResultsRow) {
            noResultsRow.hidden = visibleUsers > 0;
        }

    }


    /* ========================================================
       18. SEARCH EVENT
       ======================================================== */

    if (searchInput) {

        searchInput.addEventListener("input", function () {

            applyUserView();

        });

    }


    /* ========================================================
       19. SORT OPTION SELECTION
       ======================================================== */

    sortOptions.forEach(function (option) {

        option.addEventListener("click", function () {

            currentSort = option.dataset.sortValue;


            // Update selected option and checkmark.

            sortOptions.forEach(function (item) {

                const selected =
                    item.dataset.sortValue === currentSort;

                item.setAttribute(
                    "aria-pressed",
                    selected ? "true" : "false"
                );

                const check = item.querySelector(
                    ".menu-option-check"
                );

                if (check) {
                    check.textContent = selected ? "✓" : "";
                }

            });


            // Indicate when a non-default sort is active.

            if (sortTrigger) {

                sortTrigger.classList.toggle(
                    "is-active",
                    currentSort !== "default"
                );

            }


            closeToolbarDropdown(sortTrigger, sortMenu);

            applyUserView();

        });

    });


    /* ========================================================
       20. FILTER OPTION SELECTION
       ======================================================== */

    filterOptions.forEach(function (option) {

        option.addEventListener("click", function () {

            currentFilter = option.dataset.filterRole;


            // Update selected option and checkmark.

            filterOptions.forEach(function (item) {

                const selected =
                    item.dataset.filterRole === currentFilter;

                item.setAttribute(
                    "aria-pressed",
                    selected ? "true" : "false"
                );

                const check = item.querySelector(
                    ".menu-option-check"
                );

                if (check) {
                    check.textContent = selected ? "✓" : "";
                }

            });


            // Indicate when a specific role filter is active.

            if (filterTrigger) {

                filterTrigger.classList.toggle(
                    "is-active",
                    currentFilter !== "all"
                );

            }


            closeToolbarDropdown(filterTrigger, filterMenu);

            applyUserView();

        });

    });


    /* ========================================================
       21. INITIALIZE TABLE VIEW
       ======================================================== */

    if (userRows.length > 0) {

        applyUserView();

    }


    /* ========================================================
       22. APPLICATION INITIALIZATION
       ======================================================== */

    console.log(
        "User Management System JavaScript initialized."
    );

    console.log(
        "Add, Edit, Delete, Search, Sort and Filter are ready."
    );

});