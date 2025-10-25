// phuhuynh.js
function initPhuHuynh() {

    let nextPhuHuynhId = danhSachPhuHuynh.length ? Math.max(...danhSachPhuHuynh.map(p => p.id)) + 1 : 1;
    let editingPhuHuynhId = null;

    const parentTableBody = document.getElementById('parentTableBody');
    const parentForm = document.getElementById('parentForm');
    const searchInput = document.getElementById('searchInput');
    const parentModalEl = document.getElementById('parentModal');

    // === Render bảng ===
    function renderParentTable() {
        parentTableBody.innerHTML = '';
        danhSachPhuHuynh.forEach(ph => {
            const row = document.createElement('tr');
            row.dataset.id = ph.id;
            row.innerHTML = `
                <td>${ph.id}</td>
                <td>${ph.ten}</td>
                <td>${ph.phone}</td>
                <td>${ph.email || ''}</td>
                <td>
                    <button class="btn btn-sm btn-warning edit-btn">Sửa</button>
                    <button class="btn btn-sm btn-danger delete-btn">Xóa</button>
                </td>
            `;
            parentTableBody.appendChild(row);
        });
    }

    // === Tìm kiếm mượt ===
    function updateParentTableVisibility() {
        const filter = searchInput?.value.trim().toLowerCase() || '';
        parentTableBody.querySelectorAll('tr').forEach(row => {
            const ph = danhSachPhuHuynh.find(p => p.id == row.dataset.id);
            if (!ph) return;
            const text = (ph.ten + ' ' + ph.phone + ' ' + (ph.email || '')).toLowerCase();
            row.style.display = text.includes(filter) ? '' : 'none';
        });
    }

    if (searchInput) searchInput.addEventListener('input', updateParentTableVisibility);

    // === Nút Thêm mới ===
    const addParentBtn = document.querySelector('button[data-bs-target="#parentModal"]');
    addParentBtn.addEventListener('click', () => {
        parentForm.reset();
        editingPhuHuynhId = null;
    });

    // === Submit form ===
    parentForm.addEventListener('submit', e => {
        e.preventDefault();
        const ten = document.getElementById('parentName').value.trim();
        const phone = document.getElementById('parentPhone').value.trim();
        const email = document.getElementById('parentEmail').value.trim();

        if (!ten || !phone) {
            alert('Vui lòng nhập tên và số điện thoại!');
            return;
        }

        if (editingPhuHuynhId !== null) {
            // Sửa
            const ph = danhSachPhuHuynh.find(p => p.id === editingPhuHuynhId);
            ph.ten = ten;
            ph.phone = phone;
            ph.email = email;
        } else {
            // Thêm mới
            const id = nextPhuHuynhId++;
            danhSachPhuHuynh.push({ id, ten, phone, email });
        }

        editingPhuHuynhId = null;
        parentForm.reset();

        // Ẩn modal
        bootstrap.Modal.getOrCreateInstance(parentModalEl).hide();

        // Render lại bảng và lưu localStorage
        renderParentTable();
        updateParentTableVisibility();
        localStorage.setItem('danhSachPhuHuynh', JSON.stringify(danhSachPhuHuynh));
    });

    // === Sửa / Xóa từ bảng ===
    parentTableBody.addEventListener('click', e => {
        const row = e.target.closest('tr');
        if (!row) return;
        const id = parseInt(row.dataset.id);

        if (e.target.classList.contains('delete-btn')) {
            const index = danhSachPhuHuynh.findIndex(p => p.id === id);
            if (index !== -1) danhSachPhuHuynh.splice(index, 1);

            renderParentTable();
            updateParentTableVisibility();
            localStorage.setItem('danhSachPhuHuynh', JSON.stringify(danhSachPhuHuynh));
        } else if (e.target.classList.contains('edit-btn')) {
            const ph = danhSachPhuHuynh.find(p => p.id === id);
            document.getElementById('parentName').value = ph.ten;
            document.getElementById('parentPhone').value = ph.phone;
            document.getElementById('parentEmail').value = ph.email;
            editingPhuHuynhId = ph.id;

            bootstrap.Modal.getOrCreateInstance(parentModalEl).show();
        }
    });

    // === Init ===
    renderParentTable();
    updateParentTableVisibility();
}


