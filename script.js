document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const startScreen = document.getElementById('start-screen');
    const writeScreen = document.getElementById('write-screen');
    const libraryScreen = document.getElementById('library-screen');

    const btnCreate = document.getElementById('btn-create');
    const btnLibrary = document.getElementById('btn-library');
    const btnBackWrite = document.getElementById('btn-back-write');
    const btnSave = document.getElementById('btn-save');
    const btnBackLibrary = document.getElementById('btn-back-library');
    const btnOKB = document.getElementById('btn-okb');
    const btnBackOKB = document.getElementById('btn-back-okb');
    const okbScreen = document.getElementById('okb-screen');
    const okbBookshelf = document.getElementById('okb-bookshelf');

    const btnPrevPage = document.getElementById('btn-prev-page');
    const btnNextPage = document.getElementById('btn-next-page');
    const pageNumberDisplay = document.getElementById('page-number');

    const bookTitleInput = document.getElementById('book-title');
    const bookAuthorInput = document.getElementById('book-author');
    const bookContentInput = document.getElementById('book-content');
    const bookshelf = document.getElementById('bookshelf');

    // Page Content areas for toggling cover/text
    const leftTitleArea = document.getElementById('left-title-area');
    const leftTextArea = document.getElementById('left-text-area');

    // New button
    const btnDeletePage = document.getElementById('btn-delete-page');

    // Debug Check
    if (!btnPrevPage || !btnNextPage || !btnDeletePage) {
        console.error('Bazı butonlar bulunamadı! HTML dosyasının güncel olduğundan emin olun.');
        if (!btnPrevPage) console.error('Eksik: btn-prev-page');
        if (!btnNextPage) console.error('Eksik: btn-next-page');
        if (!btnDeletePage) console.error('Eksik: btn-delete-page');
    }

    let currentBookId = null;
    let currentPages = ['']; // Array to hold page contents
    let currentPageIndex = 0;

    // Navigation Functions - Absolute Stability
    function showScreen(targetScreen) {
        if (!targetScreen) return;

        console.log('Navigating to:', targetScreen.id);

        // 1. Instantly hide all screens and reset state
        const allScreens = [startScreen, writeScreen, libraryScreen, okbScreen];
        allScreens.forEach(screen => {
            if (screen) {
                screen.classList.add('hidden');
                screen.classList.remove('active');
                screen.style.display = 'none'; // Force hide
                screen.style.pointerEvents = 'none';
            }
        });

        // 2. Clear target screen's hidden status
        targetScreen.classList.remove('hidden');

        // 3. Set correct display type
        if (targetScreen.id === 'library-screen' || targetScreen.id === 'okb-screen') {
            targetScreen.style.display = 'block';
        } else {
            targetScreen.style.display = 'flex';
        }

        // 4. Activate after a tiny frame jump to ensure clean state
        requestAnimationFrame(() => {
            targetScreen.classList.add('active');
            targetScreen.style.pointerEvents = 'all';
        });
    }

    // Modal Elements
    const customModal = document.getElementById('custom-modal');
    const modalMessage = document.getElementById('modal-message');
    const btnModalCancel = document.getElementById('btn-modal-cancel');
    const btnModalConfirm = document.getElementById('btn-modal-confirm');

    // Helper for Custom Modal
    // callback: function to run if user says YES
    // isAlert: if true, hides the Cancel button (like a simple alert)
    function showModal(message, callback, isAlert = false) {
        modalMessage.innerText = message;
        customModal.classList.remove('hidden');

        // Handle Cancel Button Visibility
        if (isAlert) {
            btnModalCancel.style.display = 'none';
        } else {
            btnModalCancel.style.display = 'block';
        }

        // Clean up previous event listeners (to avoid stacking)
        // A simple way is to recreate the buttons or just overwrite properties
        // We'll use onclick properties ensuring they are unique each time

        btnModalConfirm.onclick = () => {
            customModal.classList.add('hidden');
            if (callback) callback();
        };

        btnModalCancel.onclick = () => {
            customModal.classList.add('hidden');
        };
    }

    // Event Listeners
    btnCreate.addEventListener('click', () => {
        currentBookId = Date.now().toString(); // New ID
        bookTitleInput.value = '';
        bookAuthorInput.value = '';
        currentPages = [''];
        currentPageIndex = 0;
        updatePageDisplay();
        showScreen(writeScreen);
    });

    btnLibrary.addEventListener('click', () => {
        renderLibrary();
        showScreen(libraryScreen);
    });

    btnBackWrite.addEventListener('click', () => {
        showModal('Kaydetmeden çıkmak istediğine emin misin?', () => {
            showScreen(startScreen);
        });
    });

    btnBackLibrary.addEventListener('click', () => {
        showScreen(startScreen);
    });

    btnOKB.addEventListener('click', () => {
        renderOKB();
        showScreen(okbScreen);
    });

    btnBackOKB.addEventListener('click', (e) => {
        e.preventDefault();
        showScreen(startScreen);
    });

    btnSave.addEventListener('click', () => {
        saveBook();
    });

    btnDeletePage.addEventListener('click', () => {
        deleteCurrentPage();
    });

    // ... (Navigation Listeners remain the same) ...


    // Page Navigation Listeners
    if (btnPrevPage) {
        btnPrevPage.addEventListener('click', () => {
            if (currentPageIndex > 0) {
                saveCurrentPage();
                animatePrevPage(currentPageIndex - 1);
                currentPageIndex--;
            }
        });
    }

    if (btnNextPage) {
        btnNextPage.addEventListener('click', () => {
            saveCurrentPage();

            // Check if we need to add a page
            if (currentPageIndex >= currentPages.length - 1) {
                currentPages.push('');
            }

            animateNextPage(currentPageIndex + 1);
            currentPageIndex++;
        });
    }

    // --- Advanced Ghost Animation Logic ---

    function createGhostPage(text) {
        const ghost = document.createElement('div');
        ghost.classList.add('ghost-page');

        const content = document.createElement('div');
        content.classList.add('ghost-content');
        content.textContent = text;

        ghost.appendChild(content);
        document.querySelector('.book').appendChild(ghost);
        return ghost;
    }

    function animateNextPage(targetIndex) {
        const currentText = bookContentInput.value;
        const ghost = createGhostPage(currentText);

        // Update REAL page immediately to NEXT content
        updatePageDisplayForIndex(targetIndex);

        // Force reflow
        ghost.offsetHeight;

        // Flip ghost to left (-180deg)
        ghost.style.transform = 'rotateY(-180deg)';

        // Cleanup
        setTimeout(() => {
            ghost.remove();
        }, 600);
    }

    function animatePrevPage(targetIndex) {
        const prevText = currentPages[targetIndex] || '';
        const ghost = createGhostPage(prevText);

        // Set start position: lying on the left (-180deg)
        ghost.style.transition = 'none';
        ghost.style.transform = 'rotateY(-180deg)';

        ghost.offsetHeight; // Force reflow

        // Enable transition and flip to right (0deg)
        ghost.style.transition = 'transform 0.6s ease-in-out';
        ghost.style.transform = 'rotateY(0deg)';

        // When landed, update real page
        setTimeout(() => {
            ghost.remove();
            updatePageDisplayForIndex(targetIndex);
        }, 600);
    }

    function saveCurrentPage() {
        if (currentPages[currentPageIndex] !== undefined) {
            currentPages[currentPageIndex] = bookContentInput.value;
        }
    }

    function updatePageDisplay() {
        updatePageDisplayForIndex(currentPageIndex);
    }

    function updatePageDisplayForIndex(index) {
        bookContentInput.value = currentPages[index] || '';
        pageNumberDisplay.innerText = `Sayfa ${index + 1}`;

        // Toggle between Cover (Title/Author) and Page Text
        if (index === 0) {
            if (leftTitleArea) leftTitleArea.classList.remove('hidden');
            if (leftTextArea) leftTextArea.classList.add('hidden');
        } else {
            if (leftTitleArea) leftTitleArea.classList.add('hidden');
            if (leftTextArea) {
                leftTextArea.classList.remove('hidden');
                leftTextArea.innerText = currentPages[index - 1] || '';
            }
        }

        if (btnPrevPage) {
            btnPrevPage.style.opacity = index === 0 ? '0.3' : '1';
            btnPrevPage.style.pointerEvents = index === 0 ? 'none' : 'all';
        }
    }

    // Core Logic
    function saveBook() {
        saveCurrentPage(); // Ensure current page is saved to array

        const title = bookTitleInput.value.trim() || 'Adsız Kitap';
        const author = bookAuthorInput.value.trim() || 'Anonim';

        // Check if empty (all pages empty and no title)
        const allContent = currentPages.join('').trim();
        if (!allContent && !bookTitleInput.value) {
            showModal('Boş bir kitabı kaydedemezsin!', null, true); // True = Alert mode
            return;
        }

        const book = {
            id: currentBookId,
            title: title,
            author: author,
            pages: currentPages, // Save array of pages
            date: new Date().toLocaleDateString('tr-TR')
        };

        // Get existing books
        let books = getBooks();

        // Check if updating or new
        const existingIndex = books.findIndex(b => b.id === currentBookId);
        if (existingIndex >= 0) {
            books[existingIndex] = book;
        } else {
            books.push(book);
        }

        localStorage.setItem('myBooks', JSON.stringify(books));

        // Visual feedback
        const originalText = btnSave.innerText;
        btnSave.innerText = 'Kaydedildi!';
        btnSave.style.backgroundColor = '#4CAF50';
        btnSave.style.color = 'white';

        setTimeout(() => {
            btnSave.innerText = originalText;
            btnSave.style.backgroundColor = ''; // Revert to CSS default
            btnSave.style.color = '';

            // ASK FOR OKB PUBLISHING
            askPublishToOKB(book);
        }, 2000);
    }

    function askPublishToOKB(book) {
        const okbMessage = `
            <strong>Bu kitabı OKB'ye (Ortak Kitaplar Bölümü) yüklemek ister misiniz?</strong>
            <br><br>
            <small>OKB: Yazdığınız kitapları tüm dünyadaki GoodBook kullanıcılarının görebileceği, okuyabileceği ortak bir platformdur. Eserini herkesle paylaşmak için harika bir yer!</small>
        `;

        showModal(okbMessage, () => {
            publishToOnline(book);
        });
    }

    function publishToOnline(book) {
        // Simulate an API call
        let onlineBooks = JSON.parse(localStorage.getItem('okbBooks') || '[]');

        // Check if already published
        const index = onlineBooks.findIndex(b => b.id === book.id);
        if (index >= 0) {
            onlineBooks[index] = book;
        } else {
            onlineBooks.push(book);
        }

        localStorage.setItem('okbBooks', JSON.stringify(onlineBooks));
        showModal('Kitabınız başarıyla OKB\'ye yüklendi! Artık herkes görebilir.', null, true);
    }

    function renderOKB() {
        okbBookshelf.innerHTML = '<div class="loading-spinner">Bulut verileri senkronize ediliyor...</div>';

        // Shorter delay for better feel
        setTimeout(() => {
            const onlineBooks = JSON.parse(localStorage.getItem('okbBooks') || '[]');
            okbBookshelf.innerHTML = '';

            if (onlineBooks.length === 0) {
                okbBookshelf.innerHTML = '<div class="empty-message">Henüz OKB\'de kitap yok. İlk yazan sen ol!</div>';
                return;
            }

            onlineBooks.forEach(book => {
                const bookEl = document.createElement('div');
                bookEl.className = 'book-item';
                bookEl.style.backgroundColor = '#2c3e50';
                bookEl.innerHTML = `
                    <button class="delete-btn btn-delete-okb" title="OKB'den Sil">🗑</button>
                    <div>
                        <div class="book-item-title">${book.title}</div>
                        <div style="color: #bbb; font-size: 0.9rem; margin-top: 5px;">${book.author || 'Anonim'}</div>
                        <div style="color: var(--gold-color); font-size: 0.7rem; margin-top: 10px;">🌐 Online Kitap</div>
                    </div>
                `;

                bookEl.addEventListener('click', (e) => {
                    // Use closest to accurately check if the delete button or its icon was clicked
                    if (!e.target.closest('.delete-btn')) {
                        console.log('Opening book:', book.title);
                        openBookFromData(book);
                    }
                });

                const deleteBtn = bookEl.querySelector('.btn-delete-okb');
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation(); // Stop click from bubbling to bookEl
                    deleteFromOKB(book.id);
                });

                okbBookshelf.appendChild(bookEl);
            });
        }, 500);
    }

    function deleteFromOKB(id) {
        showModal('Bu kitabı OKB\'den kaldırmak istediğinize emin misiniz? Diğer kullanıcılar artık bu kitaba erişemeyecek.', () => {
            let onlineBooks = JSON.parse(localStorage.getItem('okbBooks') || '[]');
            onlineBooks = onlineBooks.filter(b => b.id !== id);
            localStorage.setItem('okbBooks', JSON.stringify(onlineBooks));
            renderOKB(); // Refresh list
        });
    }

    function openBookFromData(book) {
        if (!book) {
            console.error('No book data provided');
            return;
        }

        console.log('Opening book:', book.title);

        // Update global state
        currentBookId = book.id;
        bookTitleInput.value = book.title || '';
        bookAuthorInput.value = book.author || '';

        // Load pages (legacy and new format support)
        if (book.pages && Array.isArray(book.pages)) {
            currentPages = [...book.pages];
        } else {
            currentPages = [book.content || ''];
        }

        currentPageIndex = 0;

        // Update the writing interface UI
        updatePageDisplay();

        // Navigate
        showScreen(writeScreen);
    }

    function getBooks() {
        const booksJSON = localStorage.getItem('myBooks');
        return booksJSON ? JSON.parse(booksJSON) : [];
    }

    function renderLibrary() {
        const books = getBooks();
        bookshelf.innerHTML = '';

        if (books.length === 0) {
            bookshelf.innerHTML = '<div class="empty-message">Henüz hiç kitap yazmadın. "Yeni Kitap Oluştur" diyerek başla!</div>';
            return;
        }

        books.forEach(book => {
            const bookEl = document.createElement('div');
            bookEl.className = 'book-item';
            bookEl.innerHTML = `
                <button class="delete-btn" title="Sil">🗑</button>
                <div>
                    <div class="book-item-title">${book.title}</div>
                    <div style="color: #bbb; font-size: 0.9rem; margin-top: 5px;">${book.author || 'Anonim'}</div>
                </div>
            `;

            // Open book on click (excluding delete button)
            bookEl.addEventListener('click', (e) => {
                if (!e.target.closest('.delete-btn')) {
                    openBook(book.id);
                }
            });

            // Delete functionality
            const deleteBtn = bookEl.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent opening the book
                deleteBook(book.id);
            });

            bookshelf.appendChild(bookEl);
        });
    }

    function deleteBook(id) {
        showModal('Bu kitabı silmek istediğine emin misin? Bu işlem geri alınamaz.', () => {
            let books = getBooks();
            books = books.filter(b => b.id !== id);
            localStorage.setItem('myBooks', JSON.stringify(books));
            renderLibrary();
        });
    }

    function openBook(id) {
        const books = getBooks();
        const book = books.find(b => b.id === id);

        if (book) {
            currentBookId = book.id;
            bookTitleInput.value = book.title;
            bookAuthorInput.value = book.author || '';

            // Handle legacy books (string content) vs new books (pages array)
            if (book.pages && Array.isArray(book.pages)) {
                currentPages = book.pages;
            } else {
                currentPages = [book.content || ''];
            }

            currentPageIndex = 0;
            updatePageDisplay();
            showScreen(writeScreen);
            showScreen(writeScreen);
        }
    }

    function deleteCurrentPage() {
        if (currentPages.length <= 1) {
            // If it's the only page, just clear it
            showModal('Bu sayfadaki metni silmek istediğine emin misin?', () => {
                bookContentInput.value = '';
                currentPages[0] = '';
            });
            return;
        }

        showModal(`Bu sayfayı (${currentPageIndex + 1}. sayfa) silmek istediğine emin misin?`, () => {
            // Remove current page from array
            currentPages.splice(currentPageIndex, 1);

            // Adjust index if we deleted the last page
            if (currentPageIndex >= currentPages.length) {
                currentPageIndex = currentPages.length - 1;
            }

            updatePageDisplay();
        });
    }
});
