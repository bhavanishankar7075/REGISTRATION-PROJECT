document.addEventListener("DOMContentLoaded", () => {
  // --- DOM Element Selections ---
  const studentForm = document.getElementById("student-form");
  const studentTableBody = document.querySelector("#student-table tbody");
  const searchInput = document.getElementById("search-input");
  const studentCountBadge = document.getElementById("student-count-badge");
  const recordsPlaceholder = document.getElementById("records-placeholder");
  const tableWrapper = document.querySelector(".table-wrapper");
  const toastContainer = document.getElementById("toast-container");
  const modal = document.getElementById("delete-modal");
  const confirmDeleteBtn = document.getElementById("confirm-delete-btn");
  const cancelDeleteBtn = document.getElementById("cancel-delete-btn");
  const registerBtn = document.querySelector(".btn-register");
  const clearBtn = document.getElementById("clear-btn");
  const exportBtn = document.getElementById("export-btn");
  const tableHeaders = document.querySelectorAll(
    "#student-table thead th[data-column]"
  );

  // --- State Management ---
  let students = JSON.parse(localStorage.getItem("students")) || [];
  let editingIndex = null;
  let recordToDeleteIndex = null;
  let sortState = { column: null, order: "asc" };

  // --- Core Functions ---
  const showToast = (message, type = "success") => {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  const saveToLocalStorage = () => {
    localStorage.setItem("students", JSON.stringify(students));
  };

  const renderTable = () => {
    studentCountBadge.textContent = students.length;
    recordsPlaceholder.style.display = students.length === 0 ? "block" : "none";
    tableWrapper.style.display = students.length === 0 ? "none" : "block";

    studentTableBody.innerHTML = "";

    let displayData = [...students];

    // Search Filter
    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
      displayData = displayData.filter((student) =>
        Object.values(student).some((val) =>
          val.toLowerCase().includes(searchTerm)
        )
      );
    }

    // Sorting
    if (sortState.column) {
      displayData.sort((a, b) => {
        const valA = a[sortState.column].toLowerCase();
        const valB = b[sortState.column].toLowerCase();
        if (valA < valB) return sortState.order === "asc" ? -1 : 1;
        if (valA > valB) return sortState.order === "asc" ? 1 : -1;
        return 0;
      });
    }

    displayData.forEach((student) => {
      const originalIndex = students.findIndex((s) => s.id === student.id);
      const row = document.createElement("tr");
      row.innerHTML = `
                <td data-label="Name">${student.name}</td>
                <td data-label="Student ID">${student.id}</td>
                <td data-label="Email">${student.email}</td>
                <td data-label="Contact">${student.contact}</td>
                <td data-label="Actions">
                    <button class="edit-btn" data-index="${originalIndex}">Edit</button>
                    <button class="delete-btn" data-index="${originalIndex}">Delete</button>
                </td>
            `;
      studentTableBody.appendChild(row);
    });
  };

  // --- Form and Button Logic ---
  const clearForm = () => {
    studentForm.reset();
    editingIndex = null;
    registerBtn.textContent = "REGISTER STUDENT";
    document
      .querySelectorAll(".error-message")
      .forEach((el) => (el.textContent = ""));
    document
      .querySelectorAll("input.invalid")
      .forEach((el) => el.classList.remove("invalid"));
  };

  const exportToCSV = () => {
    if (students.length === 0) {
      showToast("No data to export.", "error");
      return;
    }
    const headers = ["Name", "Student ID", "Email", "Contact No"];
    const csvRows = [headers.join(",")];

    students.forEach((student) => {
      const values = [student.name, student.id, student.email, student.contact];
      csvRows.push(values.join(","));
    });

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "student_records.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Data exported successfully!");
  };

  // --- Validation (Unchanged) ---
  const showError = (i, t) => {
    const e = i.parentElement;
    (e.querySelector(".error-message").textContent = t),
      i.classList.add("invalid");
  },
    hideError = (i) => {
      const t = i.parentElement;
      (t.querySelector(".error-message").textContent = ""),
        i.classList.remove("invalid");
    };
  const validateForm = () => {
    let i = !0;
    const t = document.getElementById("student-name"),
      e = document.getElementById("student-id"),
      o = document.getElementById("email-id"),
      a = document.getElementById("contact-no"),
      s = [t, e, o, a];
    return (
      s.forEach(hideError),
      /^[a-zA-Z\s]+$/.test(t.value) ||
      !1 == (i = !showError(t, "Name can only contain letters and spaces.")),
      /^\d+$/.test(e.value)
        ? students.some((t, o) => t.id === e.value && o !== editingIndex) &&
        (showError(e, "This Student ID already exists."), (i = !1))
        : !1 == (i = !showError(e, "Student ID can only contain numbers.")),
      /^\S+@\S+\.\S+$/.test(o.value) ||
      !1 == (i = !showError(o, "Please enter a valid email address.")),
      /^\d{10}$/.test(a.value) ||
      !1 == (i = !showError(a, "Contact number must be exactly 10 digits.")),
      s.forEach((t) => {
        "" === t.value.trim() &&
          (showError(t, "This field is required."), (i = !1));
      }),
      i
    );
  };

  // --- Event Listeners ---
  studentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    const studentData = {
      name: document.getElementById("student-name").value.trim(),
      id: document.getElementById("student-id").value.trim(),
      email: document.getElementById("email-id").value.trim(),
      contact: document.getElementById("contact-no").value.trim(),
    };
    if (null !== editingIndex) {
      (students[editingIndex] = studentData),
        showToast("Student updated successfully!"),
        (editingIndex = null);
    } else students.push(studentData), showToast("Student added successfully!");
    (registerBtn.textContent = "REGISTER STUDENT"),
      saveToLocalStorage(),
      renderTable(),
      studentForm.reset();
  });
  studentTableBody.addEventListener("click", (e) => {
    const t = e.target.dataset.index;
    if (e.target.classList.contains("edit-btn")) {
      const o = students[t];
      (document.getElementById("student-name").value = o.name),
        (document.getElementById("student-id").value = o.id),
        (document.getElementById("email-id").value = o.email),
        (document.getElementById("contact-no").value = o.contact),
        (editingIndex = parseInt(t)),
        (registerBtn.textContent = "UPDATE STUDENT"),
        document.getElementById("student-name").focus();
    }
    e.target.classList.contains("delete-btn") &&
      ((recordToDeleteIndex = parseInt(t)), modal.classList.add("show"));
  });
  tableHeaders.forEach((header) => {
    header.addEventListener("click", () => {
      const t = header.dataset.column;
      sortState.column === t
        ? (sortState.order = "asc" === sortState.order ? "desc" : "asc")
        : (sortState = { column: t, order: "asc" }),
        tableHeaders.forEach((t) => {
          t.classList.remove("sort-active", "sort-asc", "sort-desc");
        }),
        header.classList.add("sort-active", `sort-${sortState.order}`),
        renderTable();
    });
  });
  confirmDeleteBtn.addEventListener("click", () => {
    students.splice(recordToDeleteIndex, 1),
      saveToLocalStorage(),
      renderTable(),
      modal.classList.remove("show"),
      showToast("Student deleted successfully!");
  });
  const closeModal = () => {
    modal.classList.remove("show");
  };
  cancelDeleteBtn.addEventListener("click", closeModal),
    modal.addEventListener("click", (e) => e.target === modal && closeModal());
  clearBtn.addEventListener("click", clearForm);
  exportBtn.addEventListener("click", exportToCSV);
  searchInput.addEventListener("input", renderTable);

  // --- Initial Load ---
  renderTable();
});
