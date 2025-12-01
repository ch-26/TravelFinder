import { ITEMS } from "../../constants/items.js";
const savedPlayer = JSON.parse(localStorage.getItem("selectedPlayer"));

const shop = $(".shop-wrapper");

// Grab the balance span
const balance = $("#balance");

// Set its text from the players score
balance.text(`Balance: $${savedPlayer.totalScore}`);

function updateBalance() {
    balance.text(`Balance: ${savedPlayer.totalScore}$`);
}

updateBalance();

//LAZY LOAD 🦥
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        const box = $(entry.target) //product card
        const info = box.find(".item-left, .item-right");

        //25% fade in
        if(entry.isIntersecting) {
            if (entry.intersectionRatio >= 0.25) {
                info.addClass("visible");
            }
        }

        //75% fade out
        if (entry.intersectionRatio < 0.75) {
            info.removeClass("visible")
        }
    });
}, { threshold: [0, 0.25, 0.75] });

//append/add the REAL items
$.each(ITEMS, (index, item) => {
    const itemBox = $(`
        <div class="item-box">
         <div class="item-left">
            <div class="product-title">${item.title}</div>
            <div class="product-description">${item.description}</div>
      </div>
      <div class="item-middle">
        <img src="${item.image}" alt="${item.title}" class="product-image">
      </div>
      <div class="item-right">
        <div class="product-price">$${item.price}</div>
        <div class="product-rating">${"★".repeat(Math.round(item.rating.rate))}</div>
        <button class="purchase-btn">Purchase</button>
      </div>
    </div>             
         `);

    //item purchase
    itemBox.find(".purchase-btn").on("click", ()=> {
        if (savedPlayer.totalScore >= item.price) {
            savedPlayer.totalScore -= item.price;
            updateBalance();
            alert(`You bought ${item.title} for ${item.price}!`)
        } else {
            alert("Not enough balance!");
        }
    });

    shop.append(itemBox)

    observer.observe(itemBox[0]); 
});

//asg #4 button
$("#go-to-selection").on("click", function () {
    window.location.href = "../character-selection/player-selection.html";
});
