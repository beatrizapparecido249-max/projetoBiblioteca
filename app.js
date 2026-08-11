// Importações do Firebase SDK 10+
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Configuração Firebase
const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "SEU_AUTH_DOMAIN",
  projectId: "SEU_PROJECT_ID",
  storageBucket: "SEU_STORAGE_BUCKET",
  messagingSenderId: "SEU_MESSAGING_SENDER_ID",
  appId: "SEU_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const booksRef = collection(db, "books");

// Mapeamento de Elementos DOM
const bookForm = document.getElementById("book-form");
const bookIdInput = document.getElementById("book-id");
const coverUrlInput = document.getElementById("cover-url");
const titleInput = document.getElementById("title");
const authorInput = document.getElementById("author");
const yearInput = document.getElementById("year");
const statusInput = document.getElementById("status");
const formTitle = document.getElementById("form-title");
const btnSave = document.getElementById("btn-save");
const btnCancel = document.getElementById("btn-cancel");
const booksList = document.getElementById("books-list");
const searchInput = document.getElementById("search-input");
const tabButtons = document.querySelectorAll(".tab-btn");
const btnGeneratePdf = document.getElementById("btn-generate-pdf");

const apiSearchInput = document.getElementById("api-search");
const btnApiSearch = document.getElementById("btn-api-search");
const catalogGrid = document.getElementById("catalog-grid");
const catalogSearchInput = document.getElementById("catalog-search");
const btnCatalogSearch = document.getElementById("btn-catalog-search");
const toastContainer = document.getElementById("toast-container");

const totalBooksEl = document.getElementById("total-books");
const availableBooksEl = document.getElementById("available-books");
const borrowedBooksEl = document.getElementById("borrowed-books");

let localBooks = []; 
let currentFilteredBooks = [];
let currentTab = "all";

// --------------------------------------------------------------------------
// 1. SISTEMA DE FAÍSCAS MÁGICAS DOURADAS (CANVAS LUMOS)
// --------------------------------------------------------------------------
function initInteractiveParticles() {
  const canvas = document.getElementById("particle-canvas");
  const ctx = canvas.getContext("2d");

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const mouse = { x: null, y: null, radius: 140 };

  window.addEventListener("mousemove", (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
  });

  class MagicParticle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = Math.random() * 2.5 + 1;
      this.vx = (Math.random() - 0.5) * 0.8;
      this.vy = (Math.random() - 0.5) * 0.8;
      this.colors = ["rgba(238, 186, 48, 0.6)", "rgba(255, 215, 0, 0.7)", "rgba(244, 235, 208, 0.5)"];
      this.color = this.colors[Math.floor(Math.random() * this.colors.length)];
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#eeba30";
      ctx.fill();
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      if (mouse.x && mouse.y) {
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouse.radius) {
          let force = (mouse.radius - distance) / mouse.radius;
          let directionX = dx / distance;
          let directionY = dy / distance;
          this.x -= directionX * force * 3;
          this.y -= directionY * force * 3;
        }
      }
    }
  }

  const particles = Array.from({ length: 45 }, () => new MagicParticle());

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let a = 0; a < particles.length; a++) {
      for (let b = a; b < particles.length; b++) {
        let dx = particles[a].x - particles[b].x;
        let dy = particles[a].y - particles[b].y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 110) {
          ctx.strokeStyle = `rgba(238, 186, 48, ${0.4 - distance / 110})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(particles[b].x, particles[b].y);
          ctx.stroke();
        }
      }
    }

    particles.forEach((p) => {
      p.update();
      p.draw();
    });

    requestAnimationFrame(animate);
  }

  animate();
}

// --------------------------------------------------------------------------
// 2. EFEITO PARALLAX NO PONTEIRO DO RATO
// --------------------------------------------------------------------------
function initParallaxEffect() {
  const parallaxElements = document.querySelectorAll("[data-parallax-speed]");

  window.addEventListener("mousemove", (e) => {
    const x = (e.clientX - window.innerWidth / 2) / 100;
    const y = (e.clientY - window.innerHeight / 2) / 100;

    parallaxElements.forEach((el) => {
      const speed = parseFloat(el.getAttribute("data-parallax-speed")) || 0.1;
      el.style.transform = `translate3d(${x * speed * 30}px, ${y * speed * 30}px, 0)`;
    });
  });
}

// --------------------------------------------------------------------------
// 3. INTRO HOGWARTS ANIMATION & GSAP
// --------------------------------------------------------------------------
function startIntro() {
  const introOverlay = document.getElementById("intro-overlay");
  const body = document.body;
  const statusText = document.querySelector(".loader-status");

  const magicalStatuses = [
    "Consultando o Chapéu Seletor...",
    "Conectando à Biblioteca de Hogwarts...",
    "Desbloqueando feitiços de busca...",
    "Lumos! Acervo Revelado!"
  ];

  let sIndex = 0;
  const statusInterval = setInterval(() => {
    if (sIndex < magicalStatuses.length) {
      statusText.textContent = magicalStatuses[sIndex];
      sIndex++;
    }
  }, 700);

  setTimeout(() => {
    clearInterval(statusInterval);
    introOverlay.classList.add("finished");

    setTimeout(() => {
      body.classList.remove("loading");
      body.classList.add("ready");

      setTimeout(() => {
        introOverlay.remove();
        showToast("Bem-vindo ao Acervo Mágico BiblioTech!", "info");
        initGSAPScrollytelling();
      }, 1000);
    }, 500);
  }, 3500);
}

function initGSAPScrollytelling() {
  gsap.registerPlugin(ScrollTrigger);

  gsap.utils.toArray(".gs-reveal").forEach((element) => {
    gsap.fromTo(
      element,
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: element,
          start: "top 85%",
          toggleActions: "play none none none"
        }
      }
    );
  });
}

// --------------------------------------------------------------------------
// 4. DIGITAÇÃO DE SUBTÍTULO
// --------------------------------------------------------------------------
function initTypewriterEffect() {
  const textElement = document.getElementById("typewriter-text");
  const fullText = "Gestão de Acervo Mágico & Obras Raras";
  let index = 0;

  textElement.innerHTML = `<span class="typewriter-cursor"></span>`;
  const cursor = textElement.querySelector(".typewriter-cursor");

  setTimeout(() => {
    const interval = setInterval(() => {
      if (index < fullText.length) {
        cursor.insertAdjacentText("beforebegin", fullText.charAt(index));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 45);
  }, 600);
}

// --------------------------------------------------------------------------
// 5. TOAST NOTIFICATIONS MÁGICAS
// --------------------------------------------------------------------------
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  const icon = type === "success" ? "✨" : type === "error" ? "⚡" : "📜";

  toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";
    toast.style.transition = "all 0.4s ease";
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

// --------------------------------------------------------------------------
// 6. EXPORTAÇÃO EM PERGAMINHO (PDF)
// --------------------------------------------------------------------------
btnGeneratePdf.addEventListener("click", () => {
  if (!currentFilteredBooks || currentFilteredBooks.length === 0) {
    showToast("Não há tomos para exportar.", "info");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(116, 0, 1);
  doc.text("BiblioTech - Relatorio do Acervo Magico", 14, 20);

  const tableData = currentFilteredBooks.map((book, index) => [
    index + 1,
    book.title,
    book.author,
    book.year || "N/A",
    book.status
  ]);

  doc.autoTable({
    startY: 30,
    head: [["#", "Titulo", "Autor / Bruxo", "Ano", "Status"]],
    body: tableData,
    theme: "grid",
    headStyles: { fillColor: [116, 0, 1] }
  });

  doc.save("acervo_magico_bibliotech.pdf");
  showToast("Pergaminho PDF gerado!", "success");
});

// --------------------------------------------------------------------------
// 7. EVENTOS & FIREBASE
// --------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  startIntro();
  initInteractiveParticles();
  initParallaxEffect();
  initTypewriterEffect();
  loadOpenLibraryCatalog("harry potter");
});

btnCatalogSearch.addEventListener("click", () => {
  const query = catalogSearchInput.value.trim();
  if (query) loadOpenLibraryCatalog(query);
});

async function loadOpenLibraryCatalog(searchTerm) {
  catalogGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center;">⚡ Invocando obras da biblioteca...</p>`;

  try {
    const response = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(searchTerm)}&limit=12`);
    const data = await response.json();

    catalogGrid.innerHTML = "";

    if (!data.docs || data.docs.length === 0) {
      catalogGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center;">Nenhuma obra encontrada.</p>`;
      return;
    }

    data.docs.forEach((book) => {
      const coverUrl = book.cover_i 
        ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` 
        : "https://via.placeholder.com/100x145?text=Sem+Capa";

      const title = book.title || "Título Desconhecido";
      const author = book.author_name ? book.author_name[0] : "Autor Desconhecido";
      const year = book.first_publish_year || 2024;

      const isAlreadySaved = localBooks.some((b) => b.title.toLowerCase() === title.toLowerCase());

      const card = document.createElement("div");
      card.className = "catalog-card micro-hover";
      card.innerHTML = `
        <img src="${coverUrl}" alt="${escapeHtml(title)}" />
        <div class="catalog-card-title">${escapeHtml(title)}</div>
        <div class="catalog-card-author">${escapeHtml(author)}</div>
        <button class="btn-add-catalog ${isAlreadySaved ? "added" : ""}" ${isAlreadySaved ? "disabled" : ""}>
          ${isAlreadySaved ? "Guardado ✨" : "🪄 Adicionar ao Acervo"}
        </button>
      `;

      const btnAdd = card.querySelector(".btn-add-catalog");
      btnAdd.addEventListener("click", async () => {
        if (btnAdd.classList.contains("added")) return;
        const success = await quickAddBook(title, author, year, coverUrl);
        if (success) {
          btnAdd.textContent = "Guardado ✨";
          btnAdd.classList.add("added");
          btnAdd.disabled = true;
        }
      });

      catalogGrid.appendChild(card);
    });
  } catch (error) {
    catalogGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--badge-emprestado-text);">Erro ao conectar com a OpenLibrary.</p>`;
  }
}

async function quickAddBook(title, author, year, coverUrl) {
  try {
    await addDoc(booksRef, { title, author, year: Number(year) || null, status: "Disponível", coverUrl });
    showToast(`"${title}" foi adicionado ao seu acervo!`, "success");
    return true;
  } catch (error) {
    showToast("Erro ao salvar no banco de dados.", "error");
    return false;
  }
}

btnApiSearch.addEventListener("click", async () => {
  const query = apiSearchInput.value.trim();
  if (!query) return showToast("Digite um termo para busca.", "info");

  try {
    const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=1`);
    const data = await res.json();

    if (data.docs && data.docs.length > 0) {
      const book = data.docs[0];
      titleInput.value = book.title || "";
      authorInput.value = book.author_name ? book.author_name.join(", ") : "Desconhecido";
      yearInput.value = book.first_publish_year || "";
      coverUrlInput.value = book.cover_i ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg` : "";
      showToast("Dados da obra revelados!", "success");
    } else {
      showToast("Nenhuma obra encontrada.", "info");
    }
  } catch (err) {
    showToast("Erro na busca da API.", "error");
  }
});

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentTab = btn.getAttribute("data-tab");
    applyFilters();
  });
});

onSnapshot(booksRef, (snapshot) => {
  localBooks = [];
  snapshot.forEach((docSnap) => {
    localBooks.push({ id: docSnap.id, ...docSnap.data() });
  });
  updateStats(localBooks);
  applyFilters();
});

function updateStats(books) {
  totalBooksEl.textContent = books.length;
  availableBooksEl.textContent = books.filter((b) => b.status === "Disponível").length;
  borrowedBooksEl.textContent = books.filter((b) => b.status === "Emprestado").length;
}

function applyFilters() {
  const searchTerm = searchInput.value.toLowerCase();
  currentFilteredBooks = localBooks.filter((book) => {
    const matchesTab = currentTab === "all" || book.status === currentTab;
    const matchesSearch = book.title.toLowerCase().includes(searchTerm) || book.author.toLowerCase().includes(searchTerm);
    return matchesTab && matchesSearch;
  });
  renderBooks(currentFilteredBooks);
}

function renderBooks(books) {
  booksList.innerHTML = "";
  if (books.length === 0) {
    booksList.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">Nenhum tomo encontrado.</td></tr>`;
    return;
  }

  books.forEach((book) => {
    const tr = document.createElement("tr");
    const badgeClass = book.status === "Disponível" ? "badge-disponivel" : "badge-emprestado";
    const coverHTML = book.coverUrl
      ? `<img src="${book.coverUrl}" class="book-cover" />`
      : `<div class="book-cover-placeholder">📜</div>`;

    tr.innerHTML = `
      <td>${coverHTML}</td>
      <td><strong>${escapeHtml(book.title)}</strong></td>
      <td>${escapeHtml(book.author)}</td>
      <td>${book.year || "N/A"}</td>
      <td><span class="badge ${badgeClass}">${book.status}</span></td>
      <td>
        <button class="action-btn btn-edit micro-hover">✏️</button>
        <button class="action-btn btn-delete micro-hover">🗑️</button>
      </td>
    `;

    tr.querySelector(".btn-edit").addEventListener("click", () => prepareEdit(book));
    tr.querySelector(".btn-delete").addEventListener("click", () => deleteBook(book.id));
    booksList.appendChild(tr);
  });
}

bookForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const bookData = {
    title: titleInput.value.trim(),
    author: authorInput.value.trim(),
    year: Number(yearInput.value) || null,
    status: statusInput.value,
    coverUrl: coverUrlInput.value || null
  };

  const id = bookIdInput.value;
  try {
    if (id) {
      await updateDoc(doc(db, "books", id), bookData);
      showToast("Tomo atualizado com sucesso!", "success");
    } else {
      await addDoc(booksRef, bookData);
      showToast("Tomo registrado com sucesso!", "success");
    }
    resetForm();
  } catch (error) {
    showToast("Erro ao salvar o tomo.", "error");
  }
});

function prepareEdit(book) {
  bookIdInput.value = book.id;
  coverUrlInput.value = book.coverUrl || "";
  titleInput.value = book.title;
  authorInput.value = book.author;
  yearInput.value = book.year || "";
  statusInput.value = book.status;
  formTitle.textContent = "Editar Tomo";
  btnSave.textContent = "Atualizar Tomo";
  btnCancel.style.display = "block";
}

async function deleteBook(id) {
  if (confirm("Deseja banir este tomo do acervo?")) {
    try {
      await deleteDoc(doc(db, "books", id));
      showToast("Tomo removido com sucesso!", "info");
    } catch (error) {
      showToast("Erro ao remover o tomo.", "error");
    }
  }
}

btnCancel.addEventListener("click", resetForm);

function resetForm() {
  bookForm.reset();
  bookIdInput.value = "";
  coverUrlInput.value = "";
  formTitle.textContent = "Registrar Novo Tomo";
  btnSave.textContent = "Salvar no Acervo";
  btnCancel.style.display = "none";
}

searchInput.addEventListener("input", applyFilters);

function escapeHtml(text) {
  const div = document.createElement("div");
  div.innerText = text;
  return div.innerHTML;
}