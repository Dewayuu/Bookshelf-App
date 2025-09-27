document.addEventListener('DOMContentLoaded', function() {
    const submitForm = document.getElementById('bookForm');
    submitForm.addEventListener('submit', function(event) {
        event.preventDefault();
        addBook();
    });

    const searchForm = document.getElementById('searchBook');
    searchForm.addEventListener('submit', function(event) {
        event.preventDefault();
        searchBook();
    });

    const checkBox = document.getElementById('bookFormIsComplete');
    const submitButton = document.getElementById('bookFormSubmit');
    
    checkBox.addEventListener('change', function() {
        if (checkBox.checked) {
            submitButton.innerHTML = 'Masukkan Buku ke rak <span>Selesai dibaca</span>';
        } else {
            submitButton.innerHTML = 'Masukkan Buku ke rak <span>Belum selesai dibaca</span>';
        }
    });

    if (isStorageExist()) {
        loadDataFromStorage();
    }
});

const books = [];
let searchKeyword = "";
const RENDER_EVENT = 'render-book';
const SAVED_EVENT = 'saved-book';
const STORAGE_KEY = 'BOOKSHELF_APP';
 
function isStorageExist() {
  if (typeof (Storage) === undefined) {
    alert('Browser kamu tidak mendukung local storage');
    return false;
  }
  return true;
}

function addBook() {
    const addTitle = document.getElementById('bookFormTitle').value;
    const addAuthor = document.getElementById('bookFormAuthor').value;
    const addYear = parseInt(document.getElementById('bookFormYear').value);
    const addIsComplete = document.getElementById('bookFormIsComplete').checked;

    const generateID = generateId();

    const bookObject = generateBookObject(generateID, addTitle, addAuthor, addYear, addIsComplete);
    books.push(bookObject);

    document.dispatchEvent(new Event(RENDER_EVENT));

    saveData();

    document.getElementById('bookForm').reset();
}

function generateId() {
    return +new Date();
}

function generateBookObject(id, title, author, year, isComplete) {
    return {
        id,
        title,
        author,
        year,
        isComplete
    };
}

function makeBook(bookObject) {
    const bookContainer = document.createElement('div');
    bookContainer.setAttribute('data-bookid', bookObject.id);
    bookContainer.setAttribute('data-testid', 'bookItem');

    const bookTitle = document.createElement('h3');
    bookTitle.setAttribute('data-testid', 'bookItemTitle')
    bookTitle.innerText = bookObject.title;

    const bookAuthor = document.createElement('p');
    bookAuthor.setAttribute('data-testid', 'bookItemAuthor')
    bookAuthor.innerText = `Penulis: ${bookObject.author}`;

    const bookYear = document.createElement('p');
    bookYear.setAttribute('data-testid', 'bookItemYear')
    bookYear.innerText = `Tahun: ${bookObject.year}`;

    const buttonContainer = document.createElement('div');

    const toggleButton = document.createElement('button');
    toggleButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
    toggleButton.innerText = bookObject.isComplete ? 'Belum Selesai Dibaca' : 'Selesai Dibaca';

    toggleButton.addEventListener('click', function() {
        bookObject.isComplete = !bookObject.isComplete;
        document.dispatchEvent(new Event(RENDER_EVENT));
    });

    const deleteButton = document.createElement('button');
    deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
    deleteButton.innerText = 'Hapus Buku';
    deleteButton.addEventListener('click', function() {
        removeBook(bookObject.id);
    })

    buttonContainer.append(toggleButton, deleteButton);
    bookContainer.append(bookTitle, bookAuthor, bookYear, buttonContainer);

    saveData();

    return bookContainer;
}

function removeBook(bookId) {
    const bookTarget = findBookIndex(bookId);

    if (bookTarget === -1) return null;

    books.splice(bookTarget, 1);
    document.dispatchEvent(new Event(RENDER_EVENT));

    saveData();
}

function findBookIndex(bookId) {
    for (const index in books) {
        if (books[index].id === bookId) {
            return index;
        }
    }

    return -1;
}

function searchBook() {
    searchKeyword = document.getElementById('searchBookTitle').value.toLowerCase();

    document.dispatchEvent(new Event(RENDER_EVENT));
}

function saveData() {
    if (isStorageExist()) {
        const parsed = JSON.stringify(books);
        localStorage.setItem(STORAGE_KEY, parsed);
        document.dispatchEvent(new Event(SAVED_EVENT));
  }
}

function loadDataFromStorage() {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    let data = JSON.parse(serializedData);
 
    if (data !== null) {
        for (const book of data) {
        books.push(book);
        }
    }
 
    document.dispatchEvent(new Event(RENDER_EVENT));
}

document.addEventListener(SAVED_EVENT, function () {
    console.log(localStorage.getItem(STORAGE_KEY));
});

document.addEventListener(RENDER_EVENT, function() {
    const incompletedBookList = document.getElementById('incompleteBookList');
    incompletedBookList.innerHTML = '';

    const completedBookList = document.getElementById('completeBookList');
    completedBookList.innerHTML = '';

    let filteredBooks = books;

    if (searchKeyword !== "") {
        filteredBooks = books.filter(function (book) {
            return book.title.toLowerCase().includes(searchKeyword);  
        });
    }

    for (const bookItem of filteredBooks) {
        const bookElement = makeBook(bookItem);
        if (!bookItem.isComplete) {
            incompletedBookList.append(bookElement);
        } else {
            completedBookList.append(bookElement);
        }
    }
});