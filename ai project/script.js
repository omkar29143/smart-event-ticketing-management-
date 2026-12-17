// ---------- Sample event data ----------
var EVENTS = [
  { id: 1, name: "AI & Tech Summit",     category: "Technology", date: "15 Jan 2027", venue: "Mumbai", base: 500, seats: 100, sold: 85 },
  { id: 2, name: "Live Music Night", category: "Music", date: "23 Jan 2027", venue: "Pune",   base: 800, seats: 200, sold: 120 },
  { id: 3, name: "City Marathon",        category: "Sports",     date: "07 Feb 2027", venue: "Thane",  base: 300, seats: 300, sold: 90 },
  { id: 4, name: "Startup Conclave",     category: "Business",   date: "19 Feb 2027", venue: "Mumbai", base: 600, seats: 150, sold: 60 },
  { id: 5, name: "Coding Hackathon",     category: "Technology", date: "06 Mar 2027", venue: "Navi Mumbai", base: 200, seats: 80, sold: 45 }
];
 
// ---------- Saving data in the browser ----------
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function load(key, fallback) { return JSON.parse(localStorage.getItem(key)) || fallback; }
function val(id) { return document.getElementById(id).value.trim(); }
function clean(text) { var d = document.createElement("div"); d.textContent = text; return d.innerHTML; }
 
// ---------- Smart features (rule-based) ----------
function seatsLeft(ev) {
  var booked = load("bookings", []).filter(function (b) { return b.eventId === ev.id; })
    .reduce(function (sum, b) { return sum + b.qty; }, 0);
  return ev.seats - ev.sold - booked;
}
 
// Recommendation: interest match gets the most points, popularity breaks ties
function score(ev, user) {
  var match = user && ev.category === user.interest ? 100 : 0;
  return match + (ev.sold / ev.seats) * 10;
}
 
// Dynamic pricing: +25% above 80% sold, +10% above 50% sold
function price(ev) {
  var filled = (ev.seats - seatsLeft(ev)) / ev.seats;
  if (filled > 0.8) return Math.round(ev.base * 1.25);
  if (filled > 0.5) return Math.round(ev.base * 1.10);
  return ev.base;
}
 
// Fraud detection: add points for each suspicious sign
function fraudScore(user, ev, qty) {
  var mine = load("bookings", []).filter(function (b) { return b.email === user.email; });
  var risk = 0;
  if (qty > 5) risk += 40;
  if (mine.some(function (b) { return b.eventId === ev.id; })) risk += 25;
  if (mine.filter(function (b) { return Date.now() - b.time < 5 * 60 * 1000; }).length >= 2) risk += 30;
  if (/tempmail|mailinator/i.test(user.email)) risk += 30;
  return Math.min(risk, 100);
}
 
// Sentiment analysis: count positive and negative words
function sentiment(text) {
  var good = ["good", "great", "excellent", "amazing", "love", "loved", "nice", "awesome", "easy", "best"];
  var bad = ["bad", "poor", "worst", "slow", "hate", "boring", "terrible", "late", "difficult"];
  var total = 0;
  (text.toLowerCase().match(/[a-z]+/g) || []).forEach(function (w) {
    if (good.indexOf(w) > -1) total++;
    if (bad.indexOf(w) > -1) total--;
  });
  return total > 0 ? "Positive" : total < 0 ? "Negative" : "Neutral";
}
 
// Chatbot: replies based on keywords
function botReply(q) {
  q = q.toLowerCase();
  if (/\b(hi|hello|hey)\b/.test(q)) return "Hello! Ask me about booking, price, events or refunds.";
  if (q.includes("book") || q.includes("ticket")) return "Login, open Events, then click Book Now.";
  if (q.includes("price") || q.includes("cost")) return "Prices start at Rs. 200 and rise as seats fill up.";
  if (q.includes("refund") || q.includes("cancel")) return "Please contact the event organiser for refunds.";
  if (q.includes("event")) return "We have technology, music, sports and business events.";
  return "Sorry, I did not understand. Try asking about booking or price.";
}
 
document.body.insertAdjacentHTML("beforeend",
  '<button id="chatBtn" class="btn">Chat</button>' +
  '<div id="chat" hidden><b>EventSphere Assistant</b><div id="log"></div>' +
  '<form id="chatForm"><input id="msg" placeholder="Type a question" required><button class="btn">Send</button></form></div>');
document.getElementById("chatBtn").onclick = function () {
  var c = document.getElementById("chat");
  c.hidden = !c.hidden;
};
document.getElementById("chatForm").onsubmit = function (e) {
  e.preventDefault();
  var log = document.getElementById("log"), q = val("msg");
  log.innerHTML += "<p><b>You:</b> " + clean(q) + "</p><p><b>Bot:</b> " + botReply(q) + "</p>";
  log.scrollTop = log.scrollHeight;
  document.getElementById("msg").value = "";
};
 