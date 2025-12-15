let danhSachDinh = [];
let danhSachCanh = [];

let cheDoThemDinh = false;
let cheDoThemCanh = false;
let cheDoXoaDinh = false;
let cheDoXoaCanh = false;
let dinhDauCanh = null;

let doThiCoHuong = false;

const canvas = document.getElementById("bang-ve");
const ctx = canvas.getContext("2d");

class PriorityQueue {
  constructor() {
    this.values = [];
  }
  enqueue(element, priority) {
    this.values.push({ element, priority });
    this.sort();
  }
  dequeue() {
    return this.values.shift();
  }
  sort() {
    this.values.sort((a, b) => a.priority - b.priority);
  }
  isEmpty() {
    return this.values.length === 0;
  }
}

function layTrongSo(canh) {
  const tsStr = String(canh.trongSo).split("/").pop();
  return Number(tsStr) || 1;
}

function timCanh(dinh1, dinh2) {
  return danhSachCanh.find(
    (c) =>
      (c.dinh1 === dinh1 && c.dinh2 === dinh2) ||
      (!doThiCoHuong && c.dinh1 === dinh2 && c.dinh2 === dinh1)
  );
}

function tinhBacDinh(dinh) {
  let bac = 0;
  danhSachCanh.forEach((c) => {
    if (c.dinh1 === dinh || c.dinh2 === dinh) {
      bac++;
    }
    if (!doThiCoHuong && c.dinh1 === dinh && c.dinh2 === dinh) {
      bac++;
    }
  });
  return bac;
}

function layHangXom(dinh) {
  const list = [];
  danhSachCanh.forEach((c) => {
    if (c.dinh1 === dinh) list.push(c.dinh2);
    if (!doThiCoHuong && c.dinh2 === dinh) list.push(c.dinh1);
  });
  list.sort((a, b) => a.nhan.localeCompare(b.nhan));
  return list;
}

function resetMauSac() {
  danhSachDinh.forEach((d) => {
    d.mau = null;
    d.mauTrangThai = null;
  });
  danhSachCanh.forEach((c) => (c.mau = null));

  danhSachCanh.forEach((c) => {
    if (typeof c.trongSo === "string" && c.trongSo.includes("/")) {
      c.trongSo = parseInt(c.trongSo.split("/")[1]) || 1;
    }
  });
  veDoThi();
}

function xuatKetQua(text) {
  const el = document.getElementById("ket-qua");
  el.innerHTML = text;
  el.classList.add("active");
  setTimeout(() => el.classList.remove("active"), 300);
}

function timDinhTheoToaDo(x, y) {
  return danhSachDinh.find((d) => Math.hypot(d.x - x, d.y - y) <= 20);
}

function timCanhTheoToaDo(x, y, doLechToiDa = 8) {
  for (const c of danhSachCanh) {
    const x1 = c.dinh1.x;
    const y1 = c.dinh1.y;
    const x2 = c.dinh2.x;
    const y2 = c.dinh2.y;

    const A = x - x1;
    const B = y - y1;
    const C = x2 - x1;
    const D = y2 - y1;

    const cham = A * C + B * D;
    const chieuDaiBinhPhuong = C * C + D * D;

    let t = chieuDaiBinhPhuong > 0 ? cham / chieuDaiBinhPhuong : 0;
    t = Math.max(0, Math.min(1, t));

    const xGanNhat = x1 + t * C;
    const yGanNhat = y1 + t * D;

    const khoangCach = Math.hypot(x - xGanNhat, y - yGanNhat);

    if (khoangCach <= doLechToiDa) {
      return c;
    }
  }
  return null;
}

function veMuiTen(d1, d2, mau) {
  const goc = Math.atan2(d2.y - d1.y, d2.x - d1.x);
  const x = d2.x - 20 * Math.cos(goc);
  const y = d2.y - 20 * Math.sin(goc);

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(
    x - 10 * Math.cos(goc - Math.PI / 6),
    y - 10 * Math.sin(goc - Math.PI / 6)
  );
  ctx.lineTo(
    x - 10 * Math.cos(goc + Math.PI / 6),
    y - 10 * Math.sin(goc + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fillStyle = mau || "black";
  ctx.fill();
}

function veDoThi() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 1. Vẽ cạnh và Trọng số
  danhSachCanh.forEach((c) => {
    ctx.beginPath();
    ctx.moveTo(c.dinh1.x, c.dinh1.y);
    ctx.lineTo(c.dinh2.x, c.dinh2.y);

    ctx.strokeStyle = c.mau || "black";
    ctx.lineWidth = 2;
    ctx.stroke();

    const midX = (c.dinh1.x + c.dinh2.x) / 2;
    const midY = (c.dinh1.y + c.dinh2.y) / 2;

    ctx.fillStyle = c.mau || "black";
    ctx.font = "14px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    const offset = 10;
    const goc = Math.atan2(c.dinh2.y - c.dinh1.y, c.dinh2.x - c.dinh1.x);

    ctx.fillText(
      c.trongSo,
      midX + offset * Math.sin(goc),
      midY - offset * Math.cos(goc)
    );

    if (doThiCoHuong) veMuiTen(c.dinh1, c.dinh2, c.mau || "black");
  });

  // 2. Vẽ đỉnh
  danhSachDinh.forEach((d) => {
    ctx.beginPath();
    ctx.arc(d.x, d.y, 20, 0, Math.PI * 2);

    let mauTo;
    if (d.mauTrangThai) {
      mauTo = d.mauTrangThai;
    } else if (d.mau === 0) {
      mauTo = "#4CAF50"; // Green (2 phía)
    } else if (d.mau === 1) {
      mauTo = "#2196F3"; // Blue (2 phía)
    } else {
      mauTo = "yellow"; // Mặc định
    }

    ctx.fillStyle = mauTo;
    ctx.fill();
    ctx.strokeStyle = "black";
    ctx.stroke();

    ctx.fillStyle = "black";
    ctx.font = "16px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(d.nhan, d.x, d.y);
  });
}

function datLaiCheDo() {
  cheDoThemDinh = false;
  cheDoThemCanh = false;
  cheDoXoaDinh = false;
  cheDoXoaCanh = false;
  dinhDauCanh = null;
  resetMauSac();
}

function batCheDoThemDinh() {
  datLaiCheDo();
  cheDoThemDinh = true;
  xuatKetQua("Chế độ **Thêm Đỉnh** bật. Click vào canvas để thêm đỉnh.");
}

function batCheDoThemCanh() {
  datLaiCheDo();
  cheDoThemCanh = true;
  xuatKetQua(
    "Chế độ **Thêm Cạnh** bật. Click vào 2 đỉnh liên tiếp (sẽ hỏi trọng số)."
  );
}

function batCheDoXoaDinh() {
  datLaiCheDo();
  cheDoXoaDinh = true;
  xuatKetQua("⚡ **Chế độ XÓA ĐỈNH** bật. Click vào đỉnh muốn xóa.");
}

function batCheDoXoaCanh() {
  datLaiCheDo();
  cheDoXoaCanh = true;
  xuatKetQua("✂️ **Chế độ XÓA CẠNH** bật. Click vào cạnh muốn xóa.");
}

function chuyenHuongDoThi() {
  doThiCoHuong = !doThiCoHuong;
  resetMauSac();
  xuatKetQua(
    doThiCoHuong
      ? "Đã chuyển sang đồ thị **CÓ hướng**"
      : "Đã chuyển sang đồ thị **VÔ hướng**"
  );
  veDoThi();
}

canvas.addEventListener("click", function (event) {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  // --- Xử lý Xóa Cạnh ---
  if (cheDoXoaCanh) {
    const canhCanXoa = timCanhTheoToaDo(x, y);
    if (canhCanXoa) {
      const nhanCanh = `${canhCanXoa.dinh1.nhan}${doThiCoHuong ? "→" : "—"}${
        canhCanXoa.dinh2.nhan
      }`;
      danhSachCanh = danhSachCanh.filter((c) => c !== canhCanXoa);
      veDoThi();
      xuatKetQua(`🗑️ Đã xóa cạnh **${nhanCanh}**.`);
    } else {
      xuatKetQua("Click không trúng cạnh nào!");
    }
    return;
  }

  // --- Xử lý Thêm Đỉnh ---
  if (cheDoThemDinh) {
    const nhan = String.fromCharCode(65 + danhSachDinh.length);
    if (timDinhTheoToaDo(x, y)) return xuatKetQua("Vị trí quá gần đỉnh khác.");
    danhSachDinh.push({ nhan, x, y, mau: null, mauTrangThai: null });
    veDoThi();
    return;
  }

  // --- Xử lý Thêm Cạnh ---
  if (cheDoThemCanh) {
    const dinh = timDinhTheoToaDo(x, y);
    if (!dinh) return xuatKetQua("Click không trúng đỉnh nào!");

    if (!dinhDauCanh) {
      dinhDauCanh = dinh;
      xuatKetQua(`Đã chọn đỉnh đầu: **${dinh.nhan}**. Chọn đỉnh thứ hai.`);
    } else {
      const dinhCuoiCanh = dinh;
      if (dinhDauCanh === dinhCuoiCanh && !doThiCoHuong) {
        dinhDauCanh = null;
        return xuatKetQua("Không thể tạo cạnh vòng trong đồ thị vô hướng.");
      }

      const trongSoInput = prompt(
        `Nhập trọng số (hoặc sức chứa) cho cạnh ${dinhDauCanh.nhan} ${
          doThiCoHuong ? "→" : "—"
        } ${dinhCuoiCanh.nhan}:`
      );
      let trongSo = parseInt(trongSoInput) || (trongSoInput === "0" ? 0 : 1);

      const canhDaTonTai = danhSachCanh.some(
        (c) =>
          (c.dinh1 === dinhDauCanh && c.dinh2 === dinhCuoiCanh) ||
          (!doThiCoHuong && c.dinh1 === dinhCuoiCanh && c.dinh2 === dinhDauCanh)
      );

      if (!canhDaTonTai) {
        danhSachCanh.push({
          dinh1: dinhDauCanh,
          dinh2: dinhCuoiCanh,
          trongSo: trongSo,
          mau: null,
        });
        xuatKetQua(
          `Đã thêm cạnh: ${dinhDauCanh.nhan} ${doThiCoHuong ? "→" : "—"} ${
            dinhCuoiCanh.nhan
          } (TS: ${trongSo})`
        );
      } else {
        xuatKetQua("Cạnh đã tồn tại.");
      }

      dinhDauCanh = null;
      veDoThi();
    }
    return;
  }

  // --- Xử lý Xóa Đỉnh ---
  if (cheDoXoaDinh) {
    const dinhCanXoa = timDinhTheoToaDo(x, y);
    if (dinhCanXoa) {
      const nhanCu = dinhCanXoa.nhan;
      danhSachCanh = danhSachCanh.filter(
        (c) => c.dinh1 !== dinhCanXoa && c.dinh2 !== dinhCanXoa
      );
      danhSachDinh = danhSachDinh.filter((d) => d !== dinhCanXoa);

      danhSachDinh.forEach((d, i) => (d.nhan = String.fromCharCode(65 + i)));

      veDoThi();
      xuatKetQua(`🗑️ Đã xóa đỉnh ${nhanCu}.`);
    } else xuatKetQua("Click vào đỉnh muốn xóa.");
    return;
  }

  xuatKetQua("Chọn một chế độ để bắt đầu.");
});

function duyetBFS() {
  resetMauSac();
  const start = prompt("Nhập đỉnh bắt đầu (A,B,C...):").toUpperCase();
  const S = danhSachDinh.find((d) => d.nhan === start);
  if (!S) return alert("Đỉnh không tồn tại!");

  const hangDoi = [S],
    daTham = new Set([S]),
    ketQua = [];

  let step = 0;
  function runBFS() {
    if (hangDoi.length === 0) {
      resetMauSac();
      return xuatKetQua("✅ BFS hoàn thành: " + ketQua.join(" → "));
    }

    let u = hangDoi.shift();
    ketQua.push(u.nhan);

    u.mauTrangThai = "#28a745";

    layHangXom(u).forEach((v) => {
      if (!daTham.has(v)) {
        daTham.add(v);
        v.mauTrangThai = "#ffc107";
        hangDoi.push(v);
      }
    });

    veDoThi();
    xuatKetQua(
      `Bước ${++step} (BFS): Đã thăm **${u.nhan}**. Hàng đợi: [${hangDoi
        .map((d) => d.nhan)
        .join(", ")}]`
    );
    setTimeout(runBFS, 500);
  }
  runBFS();
}

function duyetDFS() {
  resetMauSac();
  const start = prompt("Nhập đỉnh bắt đầu (A,B,C...):").toUpperCase();
  const S = danhSachDinh.find((d) => d.nhan === start);
  if (!S) return alert("Đỉnh không tồn tại!");

  const ketQua = [],
    daTham = new Set();
  const steps = [];

  function dfs(u) {
    daTham.add(u);
    ketQua.push(u.nhan);
    steps.push({ dinh: u.nhan, loai: "start" });

    layHangXom(u).forEach((v) => {
      if (!daTham.has(v)) dfs(v);
    });
    steps.push({ dinh: u.nhan, loai: "end" });
  }

  dfs(S);

  let stepIndex = 0;
  function visualizeDFS() {
    if (stepIndex < steps.length) {
      const current = steps[stepIndex];
      const dinh = danhSachDinh.find((d) => d.nhan === current.dinh);

      if (current.loai === "start") {
        dinh.mauTrangThai = "red";
      } else {
        dinh.mauTrangThai = "#007bff";
      }

      veDoThi();
      xuatKetQua(
        `Bước ${++stepIndex}: Đang xét đỉnh **${
          current.dinh
        }**. Kết quả: ${ketQua.slice(0, Math.ceil(stepIndex / 2)).join(" → ")}`
      );
      setTimeout(visualizeDFS, 500);
    } else {
      resetMauSac();
      xuatKetQua("✅ DFS hoàn thành: " + ketQua.join(" → "));
    }
  }
  visualizeDFS();
}

function timDuongDiNganNhat() {
  resetMauSac();
  const s = prompt("Đỉnh bắt đầu (A,B,C...)").toUpperCase();
  const e = prompt("Đỉnh kết thúc (A,B,C...)").toUpperCase();
  const S = danhSachDinh.find((d) => d.nhan === s);
  const E = danhSachDinh.find((d) => d.nhan === e);

  if (!S || !E) return alert("Đỉnh không tồn tại!");

  const pq = new PriorityQueue();
  const khoangCach = new Map();
  const truoc = new Map();
  let steps = [];

  danhSachDinh.forEach((d) => {
    khoangCach.set(d, Infinity);
    truoc.set(d, null);
  });

  khoangCach.set(S, 0);
  pq.enqueue(S, 0);

  while (!pq.isEmpty()) {
    let { element: u, priority: dist } = pq.dequeue();

    if (dist > khoangCach.get(u)) continue;
    if (u === E) break;

    steps.push({
      u: u,
      dist: dist,
      khoangCachSnapshot: new Map(khoangCach),
      truocSnapshot: new Map(truoc),
    });

    let hasNegativeWeight = false;

    layHangXom(u).forEach((v) => {
      const canhUV = timCanh(u, v);
      const ts = layTrongSo(canhUV);

      if (ts < 0) {
        hasNegativeWeight = true;
        return;
      }

      const newDist = khoangCach.get(u) + ts;
      if (newDist < khoangCach.get(v)) {
        khoangCach.set(v, newDist);
        truoc.set(v, u);
        pq.enqueue(v, newDist);
      }
    });

    if (hasNegativeWeight) {
      return xuatKetQua(
        "❌ **Lỗi**: Thuật toán Dijkstra không hoạt động với trọng số âm!"
      );
    }
  }

  if (khoangCach.get(E) === Infinity)
    return xuatKetQua("❌ Không có đường đi giữa hai đỉnh!");

  const duong = [];
  let cur = E;
  while (cur) {
    duong.push(cur.nhan);
    cur = truoc.get(cur);
  }
  duong.reverse();

  let stepIndex = 0;
  function visualizeDijkstra() {
    if (stepIndex < steps.length) {
      resetMauSac();
      const currentStep = steps[stepIndex];
      const u = currentStep.u;

      u.mauTrangThai = "red";
      danhSachDinh.forEach((d) => {
        if (currentStep.khoangCachSnapshot.get(d) !== Infinity && d !== u) {
          d.mauTrangThai = "green";
        }
      });

      let tempCur = u;
      while (tempCur && tempCur !== S) {
        const prev = currentStep.truocSnapshot.get(tempCur);
        if (prev) {
          const canh = timCanh(prev, tempCur);
          if (canh) canh.mau = "red";
        }
        tempCur = prev;
      }
      S.mauTrangThai = "red";

      veDoThi();
      xuatKetQua(
        `Bước ${++stepIndex} (Dijkstra): Xét đỉnh **${u.nhan}** (d=${
          currentStep.dist
        }). ` +
          `Khoảng cách ngắn nhất đến E=${
            E.nhan
          } hiện tại: **${currentStep.khoangCachSnapshot.get(E)}**`
      );
      setTimeout(visualizeDijkstra, 1000);
    } else {
      resetMauSac();
      for (let i = 0; i < duong.length; i++) {
        const dinh = danhSachDinh.find((d) => d.nhan === duong[i]);
        if (dinh) dinh.mauTrangThai = "red";
        if (i < duong.length - 1) {
          const dinh1 = danhSachDinh.find((d) => d.nhan === duong[i]);
          const dinh2 = danhSachDinh.find((d) => d.nhan === duong[i + 1]);
          const canh = timCanh(dinh1, dinh2);
          if (canh) canh.mau = "red";
        }
      }
      veDoThi();
      xuatKetQua(
        `✅ Đường ngắn nhất: **${duong.join(
          " → "
        )}** (Tổng TS: ${khoangCach.get(E)})`
      );
    }
  }
  visualizeDijkstra();
}

function kiemTraDoThiHaiPhia() {
  resetMauSac();
  if (doThiCoHuong)
    return xuatKetQua("Kiểm tra 2 phía chỉ áp dụng cho đồ thị **vô hướng**.");
  if (!danhSachDinh.length) return xuatKetQua("Vui lòng thêm đỉnh trước.");

  danhSachDinh.forEach((d) => (d.mau = null));
  const mau = new Map();

  for (let dinh of danhSachDinh) {
    if (!mau.has(dinh)) {
      mau.set(dinh, 0);
      dinh.mau = 0;
      const hangDoi = [dinh];

      while (hangDoi.length) {
        let u = hangDoi.shift();

        for (let v of layHangXom(u)) {
          if (!mau.has(v)) {
            let mauKeTiep = 1 - mau.get(u);
            mau.set(v, mauKeTiep);
            v.mau = mauKeTiep;
            hangDoi.push(v);
          } else if (mau.get(v) === mau.get(u)) {
            veDoThi();
            return xuatKetQua(
              "❌ **KHÔNG** phải đồ thị 2 phía (tìm thấy cạnh giữa 2 đỉnh cùng màu)."
            );
          }
        }
      }
    }
  }

  veDoThi();
  xuatKetQua("✔ Đây là **đồ thị 2 phía**. Đã tô màu 2 nhóm đỉnh.");
}

function primMST() {
  resetMauSac();
  if (doThiCoHuong)
    return xuatKetQua("Prim chỉ áp dụng cho đồ thị **vô hướng**.");
  if (!danhSachDinh.length) return xuatKetQua("Vui lòng thêm đỉnh trước.");

  const mstCanh = [];
  const daChon = new Set();
  const dinhBatDau = danhSachDinh[0];
  daChon.add(dinhBatDau);

  let tongTrongSo = 0;
  let steps = [];

  while (daChon.size < danhSachDinh.length) {
    let canhNganNhat = null;
    let trongSoNhoNhat = Infinity;
    let hasNegativeWeight = false;

    danhSachCanh.forEach((c) => {
      let u = c.dinh1;
      let v = c.dinh2;
      let trongSo = layTrongSo(c);

      if (trongSo < 0) {
        hasNegativeWeight = true;
        return;
      }

      const uChon = daChon.has(u);
      const vChon = daChon.has(v);

      if ((uChon && !vChon) || (!uChon && vChon)) {
        if (trongSo < trongSoNhoNhat) {
          trongSoNhoNhat = trongSo;
          canhNganNhat = c;
        }
      }
    });

    if (hasNegativeWeight) {
      return xuatKetQua("❌ **Lỗi**: Prim không hoạt động với trọng số âm.");
    }

    if (canhNganNhat) {
      let dinhMoi = daChon.has(canhNganNhat.dinh1)
        ? canhNganNhat.dinh2
        : canhNganNhat.dinh1;

      mstCanh.push(canhNganNhat);
      tongTrongSo += trongSoNhoNhat;
      daChon.add(dinhMoi);

      steps.push({
        canh: canhNganNhat,
        dinhMoi: dinhMoi,
        tongTrongSo: tongTrongSo,
        mstCanhSnapshot: [...mstCanh],
        moTa: `Thêm đỉnh **${dinhMoi.nhan}** qua cạnh ${canhNganNhat.dinh1.nhan}-${canhNganNhat.dinh2.nhan} (TS: ${trongSoNhoNhat}). Tổng: ${tongTrongSo}`,
      });
    } else {
      break;
    }
  }

  if (danhSachDinh.length > 0 && daChon.size < danhSachDinh.length) {
    return xuatKetQua(
      "❌ Prim: Đồ thị **KHÔNG liên thông**. Không thể tìm MST bao trùm."
    );
  }

  xuatKetQua("Bắt đầu Trực quan hóa Prim...");
  let stepIndex = 0;
  function visualizeStep() {
    if (stepIndex < steps.length) {
      resetMauSac();
      const currentStep = steps[stepIndex];

      currentStep.mstCanhSnapshot.forEach((c) => (c.mau = "green"));

      danhSachDinh.forEach((d) => {
        if (daChon.has(d)) d.mauTrangThai = "#007bff";
      });
      currentStep.dinhMoi.mauTrangThai = "red";

      veDoThi();
      xuatKetQua(`Bước ${stepIndex + 1}: ${currentStep.moTa}`);
      stepIndex++;
      setTimeout(visualizeStep, 1000);
    } else {
      resetMauSac();
      mstCanh.forEach((c) => (c.mau = "green"));
      veDoThi();
      const canhStr = mstCanh
        .map((c) => `${c.dinh1.nhan}-${c.dinh2.nhan}`)
        .join(", ");
      xuatKetQua(
        `✅ Prim MST Hoàn thành: **Tổng trọng số = ${tongTrongSo}**. Các cạnh: ${canhStr}`
      );
    }
  }
  visualizeStep();
}

class DSU {
  constructor(nodes) {
    this.parent = new Map();
    nodes.forEach((d) => this.parent.set(d, d));
  }
  find(i) {
    if (this.parent.get(i) === i) return i;
    const root = this.find(this.parent.get(i));
    this.parent.set(i, root);
    return root;
  }
  union(i, j) {
    const rootI = this.find(i);
    const rootJ = this.find(j);
    if (rootI !== rootJ) {
      this.parent.set(rootI, rootJ);
      return true;
    }
    return false;
  }
}

function kruskalMST() {
  resetMauSac();
  if (doThiCoHuong)
    return xuatKetQua("Kruskal chỉ áp dụng cho đồ thị **vô hướng**.");
  if (!danhSachDinh.length) return xuatKetQua("Vui lòng thêm đỉnh trước.");

  let hasNegativeWeight = false;
  const canhCoTrongSo = danhSachCanh
    .map((c) => {
      const ts = layTrongSo(c);
      if (ts < 0) {
        hasNegativeWeight = true;
      }
      return {
        ...c,
        trongSo: ts,
      };
    })
    .sort((a, b) => a.trongSo - b.trongSo);

  if (hasNegativeWeight) {
    return xuatKetQua("❌ **Lỗi**: Kruskal không hoạt động với trọng số âm.");
  }

  const dsu = new DSU(danhSachDinh);
  let tongTrongSo = 0;
  let steps = [];
  let currentMST = [];
  let numEdges = 0;

  for (const canh of canhCoTrongSo) {
    const u = canh.dinh1;
    const v = canh.dinh2;

    if (dsu.union(u, v)) {
      numEdges++;
      tongTrongSo += canh.trongSo;
      currentMST.push(canh);
      steps.push({
        canh: canh,
        loai: "Chon",
        mstCanhSnapshot: [...currentMST],
        moTa: `Chọn cạnh **${u.nhan}-${v.nhan}** (TS: ${canh.trongSo}). Tổng: ${tongTrongSo}`,
      });
    } else {
      steps.push({
        canh: canh,
        loai: "Loai",
        mstCanhSnapshot: [...currentMST],
        moTa: `Loại cạnh **${u.nhan}-${v.nhan}** (TS: ${canh.trongSo}) vì tạo chu trình.`,
      });
    }
    if (numEdges === danhSachDinh.length - 1 && danhSachDinh.length > 0) break;
  }

  if (danhSachDinh.length > 0 && numEdges < danhSachDinh.length - 1) {
    xuatKetQua(
      "⚠️ Kruskal: Đồ thị **KHÔNG liên thông**. Đã tìm một Rừng bao trùm (Spanning Forest)."
    );
  }

  xuatKetQua("Bắt đầu Trực quan hóa Kruskal...");
  let stepIndex = 0;
  function visualizeStep() {
    if (stepIndex < steps.length) {
      resetMauSac();
      const currentStep = steps[stepIndex];

      currentStep.mstCanhSnapshot.forEach((c) => (c.mau = "green"));

      currentStep.canh.mau = currentStep.loai === "Chon" ? "red" : "#ffc107";

      veDoThi();
      xuatKetQua(`Bước ${stepIndex + 1}: ${currentStep.moTa}`);
      stepIndex++;
      setTimeout(visualizeStep, 1000);
    } else {
      resetMauSac();
      currentMST.forEach((c) => (c.mau = "green"));
      veDoThi();
      const canhStr = currentMST
        .map((c) => `${c.dinh1.nhan}-${c.dinh2.nhan}`)
        .join(", ");
      xuatKetQua(
        `✅ Kruskal MST Hoàn thành: **Tổng trọng số = ${tongTrongSo}**. Các cạnh: ${canhStr}`
      );
    }
  }
  visualizeStep();
}

function bfsTimDuongTangLuong(s, t, luong, cha) {
  const daTham = new Set([s]);
  const hangDoi = [s];

  cha.clear();
  cha.set(s, null);

  while (hangDoi.length > 0) {
    const u = hangDoi.shift();

    for (const c of danhSachCanh) {
      let v = null;
      let thieu = 0;
      let sucChua = Number(c.trongSo.toString().split("/").pop()) || 1;

      if (c.dinh1 === u) {
        v = c.dinh2;
        thieu = sucChua - (luong.get(c) || 0);
      } else if (c.dinh2 === u) {
        v = c.dinh1;
        thieu = luong.get(c) || 0;
      }

      if (v && thieu > 0 && !daTham.has(v)) {
        cha.set(v, u);
        daTham.add(v);
        hangDoi.push(v);
        if (v === t) return thieu;
      }
    }
  }
  return 0;
}

function fordFulkerson() {
  resetMauSac();
  if (!doThiCoHuong)
    return xuatKetQua("Ford-Fulkerson chỉ áp dụng cho đồ thị **có hướng**.");
  if (!danhSachDinh.length) return xuatKetQua("Vui lòng thêm đỉnh trước.");

  const s = danhSachDinh.find(
    (d) => d.nhan === prompt("Nhập đỉnh Nguồn (S):").toUpperCase()
  );
  const t = danhSachDinh.find(
    (d) => d.nhan === prompt("Nhập đỉnh Đích (T):").toUpperCase()
  );
  if (!s || !t) return alert("Đỉnh Nguồn/Đích không tồn tại!");
  if (s === t) return xuatKetQua("Nguồn và Đích không được trùng nhau!");

  let capacityError = false;
  danhSachCanh.forEach((c) => {
    c.trongSo = Number(c.trongSo.toString().split("/").pop()) || 1;
    if (c.trongSo < 0) {
      capacityError = true;
    }
  });
  if (capacityError) {
    return xuatKetQua(
      "❌ **Lỗi**: Ford-Fulkerson cần sức chứa (capacity) **không âm**."
    );
  }

  let luong = new Map();
  danhSachCanh.forEach((c) => luong.set(c, 0));

  let luongCucDai = 0;
  const cha = new Map();
  let luongTang;
  let steps = [];

  while ((luongTang = bfsTimDuongTangLuong(s, t, luong, cha)) > 0) {
    const duongTang = [];
    let cur = t;
    let flowUpdate = new Map(luong);

    while (cur !== s) {
      const prev = cha.get(cur);
      duongTang.push(cur.nhan);

      let canh = danhSachCanh.find((c) => c.dinh1 === prev && c.dinh2 === cur);
      if (canh) {
        flowUpdate.set(canh, (flowUpdate.get(canh) || 0) + luongTang);
      } else {
        canh = danhSachCanh.find((c) => c.dinh1 === cur && c.dinh2 === prev);
        if (canh) {
          flowUpdate.set(canh, (flowUpdate.get(canh) || 0) - luongTang);
        }
      }
      cur = prev;
    }
    duongTang.push(s.nhan);
    duongTang.reverse();

    luongCucDai += luongTang;

    steps.push({
      luongTang: luongTang,
      duongTang: duongTang.join(" → "),
      flowUpdate: flowUpdate,
      maxFlowSnapshot: luongCucDai,
    });

    luong = flowUpdate;
  }

  xuatKetQua(`Bắt đầu Ford-Fulkerson (S=${s.nhan}, T=${t.nhan})...`);
  let stepIndex = 0;
  function visualizeStep() {
    if (stepIndex < steps.length) {
      resetMauSac();
      const currentStep = steps[stepIndex];

      danhSachCanh.forEach((c) => {
        const capacity = layTrongSo(c);
        c.trongSo = `${currentStep.flowUpdate.get(c) || 0}/${capacity}`;
      });

      const pathNodes = currentStep.duongTang.split(" → ");
      for (let i = 0; i < pathNodes.length - 1; i++) {
        const u = danhSachDinh.find((d) => d.nhan === pathNodes[i]);
        const v = danhSachDinh.find((d) => d.nhan === pathNodes[i + 1]);

        let edge = danhSachCanh.find((c) => c.dinh1 === u && c.dinh2 === v);
        if (edge) edge.mau = "red";
        else {
          edge = danhSachCanh.find((c) => c.dinh1 === v && c.dinh2 === u);
          if (edge) edge.mau = "#ffc107";
        }

        u.mauTrangThai = "#007bff";
        v.mauTrangThai = "#007bff";
      }
      s.mauTrangThai = "green";
      t.mauTrangThai = "green";
      veDoThi();

      xuatKetQua(
        `Bước ${stepIndex + 1}: Đường tăng **${
          currentStep.duongTang
        }** (Luồng \\(\\Delta F = ${currentStep.luongTang}\\)). Tổng Luồng: **${
          currentStep.maxFlowSnapshot
        }**`
      );
      stepIndex++;
      setTimeout(visualizeStep, 2000);
    } else {
      resetMauSac();
      danhSachCanh.forEach((c) => {
        const capacity = layTrongSo(c);
        c.trongSo = `${luong.get(c) || 0}/${capacity}`;
        if ((luong.get(c) || 0) > 0) c.mau = "green";
      });
      veDoThi();
      xuatKetQua(
        `✅ Ford-Fulkerson Hoàn thành: Luồng cực đại là **${luongCucDai}**.`
      );
    }
  }
  visualizeStep();
}

function hierholzerEuler() {
  resetMauSac();
  if (doThiCoHuong)
    return xuatKetQua(
      "Thuật toán Euler/Fleury chỉ áp dụng cho đồ thị **vô hướng**."
    );
  if (!danhSachDinh.length) return xuatKetQua("Vui lòng thêm đỉnh trước.");

  const bacLe = danhSachDinh.filter((d) => tinhBacDinh(d) % 2 !== 0);

  let dinhBatDau = danhSachDinh[0];
  if (bacLe.length > 2) {
    return xuatKetQua(
      `❌ Đồ thị không có Chu trình/Đường đi Euler (có ${bacLe.length} đỉnh bậc lẻ).`
    );
  } else if (bacLe.length === 2) {
    xuatKetQua(
      "⚠️ Đồ thị có **Đường đi Euler** (2 đỉnh bậc lẻ). Bắt đầu từ 1 trong 2 đỉnh đó."
    );
    dinhBatDau = bacLe[0];
  } else if (bacLe.length === 0) {
    xuatKetQua("✔ Đồ thị có **Chu trình Euler** (tất cả đỉnh bậc chẵn).");
  } else {
    return xuatKetQua("❌ Đồ thị không thỏa mãn điều kiện Euler.");
  }

  const stack = [dinhBatDau];
  const chuTrinh = [];

  let danhSachCanhConLai = danhSachCanh.map((c) => ({
    ...c,
    dinh1: c.dinh1,
    dinh2: c.dinh2,
  }));
  let initialEdgesCount = danhSachCanh.length;

  while (stack.length) {
    let u = stack[stack.length - 1];

    const canhKeIndex = danhSachCanhConLai.findIndex(
      (c) => c.dinh1 === u || c.dinh2 === u
    );

    if (canhKeIndex !== -1) {
      const canhKe = danhSachCanhConLai[canhKeIndex];

      danhSachCanhConLai.splice(canhKeIndex, 1);

      const v = canhKe.dinh1 === u ? canhKe.dinh2 : canhKe.dinh1;
      stack.push(v);
    } else {
      chuTrinh.push(stack.pop().nhan);
    }
  }

  const finalPath = chuTrinh.reverse();

  if (initialEdgesCount !== finalPath.length - 1) {
    return xuatKetQua(
      `❌ Hierholzer: Không tìm được Đường đi Euler bao trùm (Đã đi ${
        finalPath.length - 1
      }/${initialEdgesCount} cạnh). Đồ thị không liên thông hoặc có đỉnh cô lập.`
    );
  }

  xuatKetQua(`✅ Hierholzer: Chu trình/Đường đi: **${finalPath.join(" → ")}**`);

  let pathIndex = 0;
  function visualizePath() {
    if (pathIndex < finalPath.length - 1) {
      resetMauSac();

      const u = danhSachDinh.find((d) => d.nhan === finalPath[pathIndex]);
      const v = danhSachDinh.find((d) => d.nhan === finalPath[pathIndex + 1]);

      u.mauTrangThai = "#007bff";
      v.mauTrangThai = "red";

      const edge = danhSachCanh.find(
        (c) =>
          (c.dinh1 === u && c.dinh2 === v) || (c.dinh1 === v && c.dinh2 === u)
      );
      if (edge) edge.mau = "red";

      veDoThi();
      xuatKetQua(`Bước ${pathIndex + 1}: ${u.nhan} → ${v.nhan}`);
      pathIndex++;
      setTimeout(visualizePath, 500);
    } else {
      resetMauSac();
      finalPath.forEach((nhan) => {
        const d = danhSachDinh.find((d) => d.nhan === nhan);
        if (d) d.mauTrangThai = "green";
      });
      veDoThi();
      xuatKetQua(`✅ Hierholzer Hoàn thành: ${finalPath.join(" → ")}`);
    }
  }
  visualizePath();
}

function xuatDoThi() {
  if (!danhSachDinh.length) return xuatKetQua("Không có dữ liệu để xuất.");

  const dataToSave = {
    nodes: danhSachDinh.map((d) => ({ nhan: d.nhan, x: d.x, y: d.y })),
    edges: danhSachCanh.map((c) => ({
      dinh1: c.dinh1.nhan,
      dinh2: c.dinh2.nhan,
      trongSo: layTrongSo(c),
    })),
    isDirected: doThiCoHuong,
  };

  const dataStr = JSON.stringify(dataToSave, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `do_thi_${Date.now()}.json`;

  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  xuatKetQua("💾 Đã xuất dữ liệu đồ thị thành file JSON.");
}

function xuatDanhSachCanh() {
  let ds = danhSachCanh
    .map(
      (c) =>
        `${c.dinh1.nhan}${doThiCoHuong ? "→" : "—"}${
          c.dinh2.nhan
        } (TS: ${layTrongSo(c)})`
    )
    .join(", ");
  xuatKetQua("Danh sách cạnh: " + (ds || "Trống."));
}

function xuatMaTranKe() {
  const n = danhSachDinh.length;
  if (!n) return xuatKetQua("Không có đỉnh!");

  const mapIndex = {};
  danhSachDinh.forEach((d, i) => (mapIndex[d.nhan] = i));

  const matran = Array.from({ length: n }, () => Array(n).fill(0));

  danhSachCanh.forEach((c) => {
    let u = mapIndex[c.dinh1.nhan];
    let v = mapIndex[c.dinh2.nhan];
    let ts = layTrongSo(c);

    if (u === undefined || v === undefined) return;

    matran[u][v] = ts;
    if (!doThiCoHuong && u !== v) matran[v][u] = ts;
  });

  let text = "Ma trận kề (Trọng số):\n";
  text += "    " + danhSachDinh.map((d) => d.nhan).join("   ") + "\n";
  matran.forEach((row, i) => {
    text +=
      danhSachDinh[i].nhan +
      " | " +
      row.map((val) => val.toString().padStart(2, " ")).join(" ") +
      "\n";
  });

  xuatKetQua("<pre>" + text + "</pre>");
}

function xuatDanhSachKe() {
  let text = "Danh sách kề:<br>";
  danhSachDinh.forEach((d) => {
    let hx = layHangXom(d)
      .map((h) => h.nhan)
      .join(", ");
    text += `${d.nhan}: [${hx}]<br>`;
  });
  xuatKetQua(text);
}

function dongBoKichThuocCanvas() {
  const w = canvas.clientWidth;
  if (canvas.width !== w || canvas.height !== 500) {
    canvas.width = w;
    canvas.height = 500;
    veDoThi();
  }
}
window.addEventListener("load", dongBoKichThuocCanvas);
window.addEventListener("resize", dongBoKichThuocCanvas);
dongBoKichThuocCanvas();
