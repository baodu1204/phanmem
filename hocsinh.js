function initHocSinh(parents) {
    const studentTableBody = document.getElementById('studentTableBody');
    const studentForm = document.getElementById('studentForm');
    const ma_ph = document.getElementById('ma_ph');
    const searchInput = document.getElementById('searchInput');
    const studentModalEl = document.getElementById('studentModal');

    if (!studentTableBody || !studentForm || !ma_ph || !searchInput || !studentModalEl) {
        console.error('initHocSinh: Thiếu element cần thiết trong DOM!');
        return;
    }

    // Biến lưu id và mã HS tiếp theo
    let nextId = danhSachHocSinh.length ? Math.max(...danhSachHocSinh.map(h => h.id)) + 1 : 1;
    let nextMaNumber = danhSachHocSinh.length ? Math.max(...danhSachHocSinh.map(h => parseInt(h.ma.replace('HS','')))) + 1 : 1;

    // Ẩn input Mã HS và vô hiệu hóa
    const maInput = document.getElementById('ma_hoc_sinh');
    if(maInput){
        maInput.parentElement.style.display = 'none';
        maInput.disabled = true;
    }

    // Khởi tạo dropdown phụ huynh
    const parentChoices = new Choices(ma_ph, {
        searchEnabled: true,
        itemSelectText: '',
        shouldSort: false,
        placeholderValue: '-- Chọn phụ huynh --',
        searchPlaceholderValue: 'Tìm tên hoặc SĐT...'
    });

    function renderParentOptions() {
        const options = parents.map(p => ({
            value: String(p.id),
            label: `${p.ten} (${p.phone})`
        }));
        parentChoices.setChoices(options, 'value', 'label', true);
    }
    renderParentOptions();

    function renderStudentTable() {
        studentTableBody.innerHTML = '';
        danhSachHocSinh.forEach(s => {
            const ph = parents.find(p => p.id == s.phuHuynhId);
            const phText = ph ? `${ph.ten} (${ph.phone})` : '[Đã xóa]';
            const row = document.createElement('tr');
            row.dataset.rowId = s.id;
            row.innerHTML = `
                <td>${s.ma}</td>
                <td>${s.ten}</td>
                <td>${s.lop}</td>
                <td>${s.diemDon}</td>
                <td>${s.diemTra}</td>
                <td data-ph-id="${s.phuHuynhId}">${phText}</td>
                <td>
                    <button class="btn btn-sm btn-warning edit-btn">Sửa</button>
                    <button class="btn btn-sm btn-danger delete-btn">Xóa</button>
                </td>
            `;
            studentTableBody.appendChild(row);
        });
    }
    renderStudentTable();

    // Thêm/Sửa học sinh
    studentForm.addEventListener('submit', function(e){
        e.preventDefault();
        const ten = document.getElementById('ho_ten').value.trim();
        const lop = document.getElementById('lop').value.trim();
        const don = document.getElementById('diem_don').value.trim();
        const tra = document.getElementById('diem_tra').value.trim();
        const phuHuynhId = parseInt(ma_ph.value);

        if(isNaN(phuHuynhId)){
            alert('Vui lòng chọn phụ huynh!');
            return;
        }

        if(studentForm.dataset.editingRow){
            // Sửa học sinh
            const id = parseInt(studentForm.dataset.editingRow);
            const hs = danhSachHocSinh.find(h => h.id === id);
            if(hs){
                hs.ten = ten;
                hs.lop = lop;
                hs.diemDon = don;
                hs.diemTra = tra;
                hs.phuHuynhId = phuHuynhId;
            }
            delete studentForm.dataset.editingRow;
        } else {
            // Thêm học sinh mới, mã HS tự sinh
            const ma = 'HS' + String(nextMaNumber++).padStart(3,'0');
            danhSachHocSinh.push({
                id: nextId++,
                ma,
                ten,
                lop,
                diemDon: don,
                diemTra: tra,
                phuHuynhId
            });
        }

        studentForm.reset();
        bootstrap.Modal.getOrCreateInstance(studentModalEl).hide();
        renderStudentTable();
    });

    // Sửa/Xóa từ bảng
    studentTableBody.addEventListener('click', function(e){
        const row = e.target.closest('tr');
        if(!row) return;
        const id = parseInt(row.dataset.rowId);

        if(e.target.classList.contains('delete-btn')){
            const index = danhSachHocSinh.findIndex(h => h.id === id);
            if(index !== -1) danhSachHocSinh.splice(index, 1);
            renderStudentTable();
        } else if(e.target.classList.contains('edit-btn')){
            const hs = danhSachHocSinh.find(h => h.id === id);
            if(!hs) return;

            document.getElementById('ho_ten').value = hs.ten;
            document.getElementById('lop').value = hs.lop;
            document.getElementById('diem_don').value = hs.diemDon;
            document.getElementById('diem_tra').value = hs.diemTra;

            // Set dropdown phụ huynh
            parentChoices.setChoiceByValue(String(hs.phuHuynhId));

            studentForm.dataset.editingRow = hs.id;
            new bootstrap.Modal(studentModalEl).show();
        }
    });

    // Tìm kiếm
    searchInput.addEventListener('keyup', function(){
        const filter = this.value.toLowerCase();
        studentTableBody.querySelectorAll('tr').forEach(row=>{
            const hs = danhSachHocSinh.find(h => h.id == row.dataset.rowId);
            if(!hs) return;
            const name = hs.ten.toLowerCase();
            const ma = hs.ma.toLowerCase();
            row.style.display = (name.includes(filter) || ma.includes(filter)) ? '' : 'none';
        });
    });

    // Cập nhật dropdown khi phụ huynh thay đổi
    window.updateParents = function(newParents){
        parents.length = 0;
        newParents.forEach(p => parents.push(p));
        renderParentOptions();
        renderStudentTable();
    }
}
