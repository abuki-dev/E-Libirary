//The E-Library Managenment ststem
//stores the Book infos Title,Author,Pub_Date,Edition
//Allows US to :-
//add new Book
//Displayy All Books
//remove Book
//at the right side Display recentl adaded 10 Books Array of 10 Book names

//developer side
//store books in object array at alocal storage
//when addign new book chek using Map or set then Pass it to then Storage Array or we can use Array.map Also to chek No Duplicate Book
// if duplicate dublechek the edition
//when abook stored it must automaticaly displayed at the books list
//recently aded books must appear on recents tab
//removing the book must lead to remove teh book from the storage
//recycle Bin to show recently deleted Books for few days

//1.1 info of Book Check Duplicate Books before save Editioon alowed for same book + quntity
//1.2 Grid Boock lists update witout refreshing
//1.3 soft Delete (Allowed recycle Bin) Delete asks quantoty
//2.1 Slide Bar for recently Added Books
//2.2 finder on input at search Bar
//3.1 Recycle Bin Pannel recently Deeletd Books
//3.2 restor the bock after dletion
//3.3 self distruct onLoad
//4.1 storages 2 diferent storages
//4.2 there must be default boks on the library

//start
//Night 1 Do CRUD

//user cliced add Boock button
//the form appeared
//filed the form then submited
//Title Autor Edition Published_Date Quantity
//accept values then add to Boocks then store Back to LocalStorage
//after save Call teh funtion Update The Grid View

let book_Form = document.getElementById("bookForm");
book_Form.addEventListener("submit", (event) => {
  event.stopImmediatePropagation();
  event.preventDefault();
  const BOOKS = localStorage.getItem("library_books") || "[]";
  if (book_Form.hasAttribute("updating")) {
    //do updte funtion here
    updateThenstore(book_Form, BOOKS);
  } else {
    storeNewBook(book_Form, BOOKS);
  }
  display_Books();
});

function storeNewBook(newBook, BOOKS) {
  let author = newBook.querySelector(".author");
  let title = newBook.querySelector(".title");
  let pub_date = newBook.querySelector(".pulbish_date");
  let quantity = newBook.querySelector(".quantity");
  let edition = newBook.querySelector(".edition");

  let array_Of_Books = JSON.parse(BOOKS);

  //let us Use foreach to chek duplicate Titl+Author+Eition using find
  // if Founded add currunt quantity then toggle isexist
  //else if not exist creat new boock then store

  let isDuplicate = array_Of_Books.find(({ Title, Author, Edition }) => {
    return (
      Title == title.value && Author == author.value && Edition == edition.value
    );
  });

  if (isDuplicate) {
    isDuplicate.Quantity += +quantity.value;
    addToRecent(isDuplicate);
  } else {
    let book = creatBoock(
      author.value,
      title.value,
      pub_date.value,
      quantity.value,
      edition.value,
    );

    book.id = generateId(array_Of_Books) || 1;
    addToRecent(book);

    array_Of_Books.push(book);
  }
  //finaly let us store TheBoocks
  localStorage.setItem("library_books", JSON.stringify(array_Of_Books));
  //TO Do diaplay All books after storing
  newBook.reset();
  return;
}

function creatBoock(Author, Title, Published_Date, Quantity, Edition) {
  return {
    Author,
    Title,
    Published_Date,
    Quantity: +Quantity,
    Edition,
  };
}

function generateId(books) {
  //find the max id for currunt boock ysing reduce
  //compare curunt value e=with max usin gmaths max
  //return tis for next iteration
  //after all return +1 for the id of new book
  return (
    books.reduce((maxId, { id }) => {
      return Math.max(maxId, id);
    }, 0) + 1
  );
}

function addToRecent(currunt) {
  const RECENT = localStorage.getItem("recently_added") || "[]";

  let array_of_recent = JSON.parse(RECENT);
  array_of_recent.unshift(currunt);

  if (array_of_recent.length > 10) {
    array_of_recent.pop();
  }

  localStorage.setItem("recently_added", JSON.stringify(array_of_recent));
  return;
}

//Display

//fisrt get the Books passed to us
//Fore each Boock create div card add class name .card to it
//then ad the specified datas Title authos and soon
// appeand them at the Container

function display_Books() {
  let container = document.getElementById("container");
  container.innerHTML = "";
  let books = localStorage.getItem("library_books") || "[]";
  JSON.parse(books).forEach(
    ({ Title, Author, Quantity, Edition, Published_Date, id }) => {
      let card = document.createElement("div");
      card.classList.add("Bookcard");
      card.setAttribute("Book-Id", id);
      //we may need aditional Divs for now those are enogh

      let bookTitle = document.createElement("h2");
      bookTitle.classList.add("title");
      bookTitle.textContent = Title;

      let bookAuthor = document.createElement("span");
      bookAuthor.classList.add("author");
      bookAuthor.textContent = Author;

      let bookPub_Date = document.createElement("span");
      bookPub_Date.classList.add("pulbish_date");
      bookPub_Date.textContent = Published_Date;

      let bookEditiion = document.createElement("span");
      bookEditiion.classList.add("edition");
      bookEditiion.textContent = Edition;

      let bookQuantity = document.createElement("span");
      bookQuantity.classList.add("quantity");
      bookQuantity.textContent = Quantity;

      let button = document.createElement("button");
      button.toggleAttribute("update");
      button.textContent = "Update";
      card.append(
        bookTitle,
        bookAuthor,
        bookPub_Date,
        bookEditiion,
        bookQuantity,
        button,
      );

      container.append(card);
    },
  );
  return;
}

//Update
//user clicks Update Button
//add eventlistner to the Container
//find the closest bookcard
//then  find the parents chidern tiltle autor and soson then display them at the form

document.getElementById("container").addEventListener("click", (event) => {
  event.preventDefault();
  event.stopImmediatePropagation();
  let cliked = event.target;

  if (cliked.hasAttribute("update")) {
    updateBookinfo(cliked.closest(".Bookcard"));
  }
  return;
});

function updateBookinfo(bookCard) {
  let emptyForm = document.getElementById("bookForm");
  emptyForm.toggleAttribute("updating");
  //which one beter filetr out the boock cliked update since its memoryreference the orginal is updated
  //or insert the book agian then after update fiind the update  still we have to filter

  //first fill out the cards info to the form
  //then  wait until submited
  //we will find the book with id in storage then we store again

  let author = emptyForm.querySelector(".author");
  author.value = bookCard.querySelector(".author").textContent;

  let title = emptyForm.querySelector(".title");
  title.value = bookCard.querySelector(".title").textContent;

  let pub_date = emptyForm.querySelector(".pulbish_date");
  pub_date.value = bookCard.querySelector(".pulbish_date").textContent;

  let quantity = emptyForm.querySelector(".quantity");
  quantity.value = bookCard.querySelector(".quantity").textContent;

  let edition = emptyForm.querySelector(".edition");
  edition.value = bookCard.querySelector(".edition").textContent;

  emptyForm.setAttribute("bookId", bookCard.getAttribute("Book-Id"));

  emptyForm.focus();
  return;
}

function updateThenstore(boockForm, BOOKS) {
  //first get attribute book id
  //parse arraysData
  //then filter out at the Book from  parsed array using the id
  // at the Bookform get values then update the currunt boock
  //set items back to local storage

  let bookId = boockForm.getAttribute("bookId");
  let array_Of_Books = JSON.parse(BOOKS);

  let bookToUpdate = array_Of_Books.find(({ id }) => {
    return id == bookId;
  });

  let author = boockForm.querySelector(".author");
  let title = boockForm.querySelector(".title");
  let pub_date = boockForm.querySelector(".pulbish_date");
  let quantity = boockForm.querySelector(".quantity");
  let edition = boockForm.querySelector(".edition");

  bookToUpdate.Author = author.value;
  bookToUpdate.Title = title.value;
  bookToUpdate.Edition = edition.value;
  bookToUpdate.Quantity = quantity.value;
  bookToUpdate.Published_Date = pub_date.value;
  //safely store Back
  localStorage.setItem("library_books", JSON.stringify(array_Of_Books));

  //Here funtion to update the cliked 




  //resete the form and related Data
  boockForm.reset();
  boockForm.toggleAttribute("updating");
  boockForm.removeAttribute("bookId");
  return;
}

//Things to fix
//display only onload from the local storage
//when adding new book append at the container
//when updating locate the cliked and update teh cliked text conetnts instade of refreshing
//updating logic must be enhanced
//
//locate cliked id
//then pass the cliked id to the form to fill values
//fill values then wehn clicked submit get  the id then
//from the container locate that id then update values no refreshing
