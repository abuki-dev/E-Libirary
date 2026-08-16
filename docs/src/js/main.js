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

////1.1 info of Book Check Duplicate Books before save Editioon allowed for same book + quntity
////1.2 Grid Boock lists update witout refreshing
////1.3 soft Delete (Allowed recycle Bin) Delete asks quantoty
//2.1 Slide Bar for recently Added Books
//2.2 finder on input at search Bar
////3.1 Recycle Bin Pannel recently Deeletd Books
////3.2 restor the bock after dletion
////3.3 self distruct onLoad
////4.1 storages 2 diferent storages
////4.2 there must be default boks on the library

////start
////Night 1 Do CRUD

////user cliced add Boock button
//the form appeared
//filed the form then submited
//Title Autor Edition Published_Date Quantity
//accept values then add to Boocks then store Back to LocalStorage
//after save Call teh funtion Update The Grid View

function createBookUi({
  Title,
  Author,
  Quantity,
  Edition,
  Published_Date,
  id,
  Expinfo,
}) {
  let container = document.getElementById("container");

  let curruntCard = document.createElement("div");

  curruntCard.classList.add("Bookcard");
  curruntCard.setAttribute("Book-Id", id);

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
  let remaining = document.createElement("span");
  let delteButoon = document.createElement("button");

  if (Expinfo) {
    button.toggleAttribute("restore");
    button.textContent = "Restore";

    remaining.classList.add("remaining");
    remaining.textContent = `${getDateRemaining(Expinfo)} Days left`;

    delteButoon.toggleAttribute("permanentDelete");
    delteButoon.textContent = "Clean";
    curruntCard.append(remaining, button, delteButoon);
  } else {
    button.toggleAttribute("update");
    button.textContent = "Update";

    delteButoon.toggleAttribute("delete");
    delteButoon.textContent = "Delete";

    curruntCard.append(button, delteButoon);
  }

  curruntCard.prepend(
    bookQuantity,
    bookEditiion,
    bookPub_Date,
    bookAuthor,
    bookTitle,
  );

  container.append(curruntCard);

  return;
}

if (document.getElementById("root")) {
  let book_Form = document.getElementById("bookForm");
  book_Form.addEventListener("submit", (event) => {
    event.stopImmediatePropagation();
    event.preventDefault();
    const BOOKS = localStorage.getItem("library_books") || "[]";
    let recybleBIn = localStorage.getItem("Recycle Bin") || "[]";

    if (book_Form.hasAttribute("updating")) {
      //do updte funtion here
      updateThenstore(book_Form, BOOKS, recybleBIn);
    } else {
      storeNewBook(book_Form, BOOKS, recybleBIn);
    }
  });

  function storeNewBook(newBook, BOOKS, recybleBIn) {
    let author = newBook.querySelector(".author");
    let title = newBook.querySelector(".title");
    let pub_date = newBook.querySelector(".pulbish_date");
    let quantity = newBook.querySelector(".quantity");
    let edition = newBook.querySelector(".edition");

    if (validateForm(author.value, title.value)) {
      showNotification("Invalid Input Detected Try Again");
      return;
    }

    let array_Of_Books = JSON.parse(BOOKS);
    let arrayOf_Recyle = JSON.parse(recybleBIn);

    //let us Use foreach to chek duplicate Titl+Author+Eition using find
    // if Founded add currunt quantity then toggle isexist
    //else if not exist creat new boock then store

    let isDuplicate = chekWether_Exists(
      array_Of_Books,
      title.value,
      author.value,
      edition.value,
    );

    //let Use chek also if it is on recycle bin
    let isOnRecycleBin = chekWether_Exists(
      arrayOf_Recyle,
      title.value,
      author.value,
      edition.value,
    );

    if (isOnRecycleBin) {
      showNotification(`Book ${title.value} is on recycle bin try rerstore`);
      return;
    }

    if (isDuplicate) {
      isDuplicate.Quantity += +quantity.value;
      //Live update the currunt card
      liveUpdate(isDuplicate);
      addToRecent(isDuplicate);
    } else {
      let book = creatBoock(
        author.value,
        title.value,
        pub_date.value,
        quantity.value,
        edition.value,
      );

      book.id = generateId(array_Of_Books, arrayOf_Recyle);
      addToRecent(book);
      //cereating new Book cared
      createBookUi(book);

      array_Of_Books.push(book);
    }
    //finaly let us store TheBoocks
    localStorage.setItem("library_books", JSON.stringify(array_Of_Books));

    newBook.reset();
    //After addig new book sort teh view
    sortBookView("title");

    return;
  }

  function creatBoock(Author, Title, Published_Date, Quantity, Edition) {
    return {
      Author: correctCase(Author),
      Title: correctCase(Title),
      Published_Date,
      Quantity: +Quantity,
      Edition,
    };
  }

  function generateId(books, recybleBIn) {
    //find the max id for currunt boock ysing reduce
    //compare curunt value e=with max usin gmaths max
    //return tis for next iteration
    //after all return +1 for the id of new book
    //the id must be generated form recyclebin also
    let maxBin_Id = recybleBIn.reduce((maxId, { id }) => {
      return Math.max(maxId, id);
    }, 0);

    return (
      books.reduce((maxBin_Id, { id }) => {
        return Math.max(maxBin_Id, id);
      }, maxBin_Id) + 1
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
  function validateForm(author, title) {
    //if the values include tags or aor the value is empty
    //if this returned true wecan continue
    //if false show message and resete
    author = author.trim();
    title = title.trim();
    return !author || !title;
  }
  ////Display

  ////fisrt get the Books passed to us
  ////Fore each Boock create div card add class name .card to it
  ////then ad the specified datas Title authos and soon
  //// appeand them at the Container

  function display_Books() {
    let books = localStorage.getItem("library_books") || "[]";

    JSON.parse(books).forEach((Bookitems) => {
      createBookUi(Bookitems);
    });
    sortBookView("title");
    return;
  }

  ////Update
  ////user clicks Update Button
  ////add eventlistner to the Container
  ////find the closest bookcard
  ////then  find the parents chidern tiltle autor and soson then display them at the form

  function updateBookinfo(bookCard) {
    let emptyForm = document.getElementById("bookForm");
    if (!emptyForm.hasAttribute("updating"))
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
    quantity.value = +bookCard.querySelector(".quantity").textContent;

    let edition = emptyForm.querySelector(".edition");
    edition.value = bookCard.querySelector(".edition").textContent;

    emptyForm.setAttribute("bookId", bookCard.getAttribute("Book-Id"));

    emptyForm.focus();
    return;
  }

  function updateThenstore(boockForm, BOOKS, RecycleBins) {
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

    if (validateForm(author.value, title.value)) {
      showNotification("Invalid Input Detected Try Again");
      return;
    }

    let isOnRecycleBin = chekWether_Exists(
      JSON.parse(RecycleBins),
      title.value,
      author.value,
      edition.value,
    );

    if (isOnRecycleBin) {
      alert(`The book ${title.value} is on recycle Bin try To Restore It`);
      boockForm.reset();
      return;
    }

    bookToUpdate.Author = correctCase(author.value);
    bookToUpdate.Title = correctCase(title.value);
    bookToUpdate.Edition = edition.value;
    bookToUpdate.Quantity = +quantity.value;
    bookToUpdate.Published_Date = pub_date.value;
    //safely store Back
    localStorage.setItem("library_books", JSON.stringify(array_Of_Books));

    //Here funtion to update the cliked
    liveUpdate(bookToUpdate);

    //resete the form and related Data
    boockForm.reset();
    boockForm.toggleAttribute("updating");
    boockForm.removeAttribute("bookId");

    return;
  }
  // Run this when the page loads or inside your setup code
  function limitFormDate() {
    const dateInput = document.querySelector("#bookForm .pulbish_date");

    // Get today's local date components
    const today = new Date();
    const year = today.getFullYear();
    // Months are 0-indexed, pad with a leading zero if under 10
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    // Format to YYYY-MM-DD
    const maxDate = `${year}-${month}-${day}`;

    // Set the native max attribute
    dateInput.setAttribute("max", maxDate);
  }

  function correctCase(text) {
    text = text.toLowerCase().trim();
    if (!text) return false;
    let ifarray = text.split(" ").reduce((arr, element) => {
      //
      element = element.at(0).toUpperCase() + element.slice(1);

      arr.push(element);

      return arr;
    }, []);
    return (text = ifarray.join(" "));
  }

  // // Things to fix
  // //display only onload from the local storage --Done
  // //when adding new book append at the container --
  // //when updating locate the cliked and update teh cliked text conetnts instade of refreshing --Done
  // //updating logic must be enhanced --80% done
  // //Uppercase the author and the Title names  --done

  ////--Done
  ////locate cliked id
  // //then pass the cliked id to the form to fill values
  //// fill values then wehn clicked submit get  the id then
  ////from the container locate that id then update values no refreshing

  function liveUpdate({
    Author,
    Title,
    Published_Date,
    Quantity,
    Edition,
    id,
  }) {
    let mainCard = document.getElementById("container");
    let liveBookcard = mainCard.querySelector(`[book-id="${id}"]`);

    let author = liveBookcard.querySelector(".author");
    author.textContent = Author;

    let title = liveBookcard.querySelector(".title");
    title.textContent = Title;

    let pub_date = liveBookcard.querySelector(".pulbish_date");
    pub_date.textContent = Published_Date;

    let quantity = liveBookcard.querySelector(".quantity");
    quantity.textContent = Quantity;

    let edition = liveBookcard.querySelector(".edition");
    edition.textContent = Edition;

    return;
  }

  //Cheking Duplicated BOOKS
  function chekWether_Exists(array_Of_Books, title, author, edition) {
    return array_Of_Books.find(({ Title, Author, Edition }) => {
      return (
        Title == correctCase(title) &&
        Author == correctCase(author) &&
        Edition == edition
      );
    });
  }
  function showNotification(tiltle) {
    let notification = document.getElementById("notification");

    notification.innerHTML = `${tiltle}`;
    notification.toggleAttribute("hidden");
    setTimeout(() => {
      notification.toggleAttribute("hidden");
    }, 3000);
  }
}
//slef destruct
//at books set peroperies to date now
//wehn loading
//updateordelate
//creat funtion that cteaes new date now
// if the dffrence /1000*60*60*24*30 maths floor is greter tah or equal to 5 remove teh book permanently

//Tomorow adjust the view suitable for the admin fix the code of display

//for users only we display books
if (document.getElementById("users")) {
  function display_Books() {
    let books = localStorage.getItem("library_books") || "[]";
    let container = document.getElementById("container");

    JSON.parse(books).forEach((element) => {
      container.append(createViewUI(element));
    });
    sortBookView("title");
  }
  function createViewUI({ Author, Title, Edition, Published_Date, id }) {
    let [year, month] = Published_Date.split("-");
    const MONTHS = [
      "JAN",
      "FEB",
      "MAR",
      "APR",
      "MAY",
      "JUN",
      "JUL",
      "AUG",
      "SEP",
      "OCT",
      "NOV",
      "DES",
    ];
    const bookBackgrounds = [
      "#767309ff", // 1. Deep Forest Green (Classic textbook)
      "#718bb1ff", // 2. Midnight Blue (Professional & deep)
      "#675695ff", // 3. Dark Plum/Purple (Elegant & creative)
      "#65366aff", // 4. Charcoal Black (Sleek minimalist)
      "#7a5d1fff", // 5. Dark Chocolate Brown (Warm & vintage)
      "#696b6aff", // 6. Muted Sage/Slate Green (Soft modern)
      "#6c97a3ff", // 7. Deep Burgundy/Maroon (Rich & bold)
      "#225f69ff", // 8. Dark Deep Teal (Modern & academic)
      "#784e49ff", // 9. Warm Terracotta/Rust (Earthy & unique)
      "#5b6173ff", // 10. Cool Slate Gray (Clean & tech-focused)
    ];

    let bookCard = document.createElement("div");

    bookCard.classList.add("Bookcard");

    bookCard.style.backgroundColor = bookBackgrounds[String(id).at(-1)];
    bookCard.innerHTML = `
        <h2 class="title">${Title}</h2>
        <span class="author">${Author}</span>
        <span class="pulbish_date">${MONTHS[month - 1] + " " + year}</span>
        <span class="edition">${Edition}</span>
     `;
    return bookCard;
  }
}

if (document.getElementById("root") || document.getElementById("trash")) {
  //first select the table headre using class name
  //add event listner to it
  //is cliked not th retur
  //else pass teh data type and the index of that colum
  //create funtion taht actepts the 2
  //the collect evry cards inside the dontaienr then form array from them
  //then sort based on the data type and column indes container index

  let table = document.querySelector(".sort-table-header");
  table.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.target.tagName != "TH") return;
    let type = event.target.dataset.type;

    sortBookView(type);
  });

  document.getElementById("container").addEventListener("click", (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    let cliked = event.target;
    if (cliked.tagName != "BUTTON") return;

    if (cliked.hasAttribute("update")) {
      //main book ading page
      updateBookinfo(cliked.closest(".Bookcard"));
    } else if (cliked.hasAttribute("delete")) {
      recycleBinRender(cliked.closest(".Bookcard"));
    } else if (cliked.hasAttribute("permanentDelete")) {
      //if we are on recycle bin
      recycleBinRender(cliked.closest(".Bookcard"), true);
    } else if (cliked.hasAttribute("restore")) {
      recycleBinRender(cliked.closest(".Bookcard"), false, true);
    }
    sortBookView("title");
  });

  //first cerate funtion to give me the date and 10 days above  as DeletionDate and ExpDate
  // when moving to the recle bin add this property as Expiration
  // when resotoign remove this Property

  function generateExpDate() {
    //generate new date
    //then generate exp date as string string
    //set it as set exp tehen return
    let datenow = new Date();
    let expidate = new Date();
    expidate.setDate(datenow.getDate() + 30);
    return {
      Deleted: datenow,
      ExpDate: expidate,
    };
  }
  function getDateRemaining({ ExpDate }) {
    let date_Now = new Date();
    let expDate = new Date(ExpDate);
    return ((expDate - date_Now) / (1000 * 60 * 60 * 24)).toFixed();
  }

  function removeExpiredeBooks() {
    let trash = localStorage.getItem("Recycle Bin") || "[]";
    let array_of_Deleted = JSON.parse(trash);

    array_of_Deleted.forEach(({ Expinfo }, index) => {
      if (checkExpired(Expinfo)) {
        array_of_Deleted.splice(index, 1);
      }
    });

    localStorage.setItem("Recycle Bin", JSON.stringify(array_of_Deleted));

    array_of_Deleted.forEach((element) => {
      createBookUi(element);
    });
    sortBookView("remaining");
    return;
  }

  //chek wether the book expired using the Delated date an expird date
  function checkExpired({ ExpDate }) {
    let currunt_date = new Date();
    let expiridate = new Date(ExpDate);
    return expiridate - currunt_date >= 0 ? false : true;
  }
}

function sortBookView(dataType) {
  let container = document.getElementById("container");
  let allcards = container.querySelectorAll(".Bookcard");
  let arrayfromCards = Array.from(allcards);

  if (["author", "title", "pulbish_date", "remaining"].includes(dataType)) {
    //sort values as string
    arrayfromCards.sort((a, b) => {
      return a.querySelector(`.${dataType}`).textContent >
        b.querySelector(`.${dataType}`).textContent
        ? 1
        : -1;
    });
  } else {
    //soer values ass number
    arrayfromCards.sort((a, b) => {
      return (
        a.querySelector(`.${dataType}`).textContent -
        b.querySelector(`.${dataType}`).textContent
      );
    });
  }

  container.append(...arrayfromCards);
  return true;
}

//recycle Bin at local storage
//when funtion called
//get deleted books
//get also the lobraribooks
//find the item that is cliked on the storage
//splice the boock from storage uing find indesx
//add the founded book to the recycle binn
//self distruct logic soon

function recycleBinRender(clikedCard, isPermanentDelete, isRestore) {
  let bookId = clikedCard.getAttribute("book-id");
  let recyleBinBooks = localStorage.getItem("Recycle Bin") || "[]";
  let libraryBooks = localStorage.getItem("library_books") || "[]";

  let array_Of_Books = JSON.parse(libraryBooks);
  let array_of_Deleted = JSON.parse(recyleBinBooks);

  if (isPermanentDelete || isRestore) {
    let booktoRestore = array_of_Deleted.find(({ id }) => {
      return id == bookId;
    });
    if (isRestore) {
      delete booktoRestore.Expinfo;
      array_Of_Books.push(booktoRestore);
    }
    let idx_todelet_or_torestore = array_of_Deleted.findIndex(({ id }) => {
      return id == bookId;
    });

    array_of_Deleted.splice(idx_todelet_or_torestore, 1);
    clikedCard.remove();

    localStorage.setItem("Recycle Bin", JSON.stringify(array_of_Deleted));
    localStorage.setItem("library_books", JSON.stringify(array_Of_Books));

    return;
  }

  let bookToDelete = array_Of_Books.find(({ id }) => {
    return id == bookId;
  });

  //? here if the bbok to delete is not founded alert message telling teh usre to refresh
  //? set self distract later now just store to recycle bin
  let indexofBook = array_Of_Books.findIndex(({ id }) => {
    return id == bookId;
  });

  array_Of_Books.splice(indexofBook, 1);
  bookToDelete.Expinfo = generateExpDate();

  //after removing teh currunt book let at atorage let us push to recycle bin

  array_of_Deleted.unshift(bookToDelete);

  //now let us store back to storage and remove teh card cliked

  localStorage.setItem("library_books", JSON.stringify(array_Of_Books));
  localStorage.setItem("Recycle Bin", JSON.stringify(array_of_Deleted));

  clikedCard.remove();
  return;
}
