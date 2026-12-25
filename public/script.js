
const $ = (s) => document.querySelector(s);
const h = (t, a = {}, ...k) => {
  const e = document.createElement(t);
  for (const x in a) {
    if (x === "on") for (const n in a.on) e.addEventListener(n, a.on[n]);
    else if (x === "class") e.className = a[x];
    else e[x] = a[x];
  }
  k.flat(Infinity).forEach((c) => e.append(c instanceof Node ? c : document.createTextNode(c ?? "")));
  return e;
};
const ld = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};
const sv = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
  }
};
const API = "/api";
const api = (p, o = {}) => fetch(API + p, { ...o, headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("token") }, body: o.body && JSON.stringify(o.body) }).then((r) => r.json()).then((r) => {
  if (r && r.error === "Please sign in" && U) {
    localStorage.removeItem("token");
    U = null;
    render();
  }
  return r;
}).catch(() => ({ error: "Cannot reach the CodeLoop server. Please try again later." }));
const hash = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const LOGO = '<svg viewBox="-6 -4 132 68"><path class="lp2" d="M60 30 C75 8 110 8 110 30 S75 52 60 30 S10 8 10 30 S45 52 60 30Z"/><circle class="dot" r="5"/></svg>';
const sp = $("#sp"), hideSp = () => {
  sp.classList.add("out");
  setTimeout(() => sp.remove(), 800);
};
sp.onclick = hideSp;
setTimeout(hideSp, 3800);
const JSEC = [["JavaScript Basics", 0], ["JS Web API", 31], ["JS Advanced", 35], ["Old Technologies", 45], ["JS Examples", 48]];
const JL = [
  'JS Home§JavaScript is the language that makes web pages come alive: buttons click, menus open, games run. Press Run to run your first line.§console.log("Welcome to JavaScript!");',
  'JS Introduction§JavaScript was created in 1995. It runs in every browser, on servers (Node.js) and inside apps. It is easy to start and very powerful.§console.log("2 + 2 =", 2 + 2);',
  'JS Where To§JavaScript goes inside a script tag in an HTML page, or in a separate .js file linked to the page. Big programs are kept in files.§console.log("Code runs top to bottom, line by line");',
  'JS Output§A script can show results four ways: console.log (the console), alert (a pop-up), document.write (the page) and innerHTML (inside an element).§console.log("Hello");\nconsole.log(["a", "b"]);',
  "JS Syntax§Statements end with ; and names are case-sensitive (age and Age are different). let makes a changeable variable, const a fixed one. // starts a comment.§let age = 10; // a variable\nconst pi = 3.14;\nconsole.log(age, pi);",
  "JS Operators§+ - * / % ** do maths, = stores a value, === compares exactly, && || ! combine conditions, and ?: chooses one of two values.§console.log(7 % 3, 2 ** 3, 5 === 5, true && false);",
  'JS If Conditions§if runs code only when a condition is true. else if adds more choices and else catches the rest. switch checks many exact values neatly.§let m = 75;\nif (m >= 90) console.log("A");\nelse if (m >= 60) console.log("B");\nelse console.log("C");',
  'JS Loops§Loops repeat work. for counts, while repeats until a condition fails, for...of walks through a list. break stops early; continue skips one turn.§for (let i = 1; i <= 5; i++) {\n  console.log("Round", i);\n}',
  'JS Strings§A string is text in quotes. Handy tools: length, toUpperCase(), slice(), includes(), split(), replace(), and template strings written with backticks.§const s = "CodeLoop";\nconsole.log(s.length, s.toUpperCase(), s.slice(0, 6));',
  'JS Numbers§JavaScript has one number type for whole numbers and decimals. Number(), parseInt() and toFixed() convert and format. NaN means “not a number”.§console.log(0.1 + 0.2, (3.14159).toFixed(2), Number("42") + 1, parseInt("7px"));',
  "JS Functions§A function is a named recipe you can reuse. Parameters are inputs and return gives the output. Arrow functions are a short way to write them.§function add(a, b) { return a + b; }\nconst mul = (a, b) => a * b;\nconsole.log(add(2, 3), mul(4, 5));",
  'JS Timers§setTimeout runs code once after a delay and setInterval repeats it. clearTimeout and clearInterval stop them. Time is in milliseconds.§setTimeout(() => console.log("Three..."), 200);\nsetTimeout(() => console.log("Go!"), 400);',
  'JS Objects§An object stores related data as key: value pairs, like a student card. Read values with a dot and add or change them any time.§const card = { name: "Asha", dept: "CSE" };\ncard.sem = 3;\nconsole.log(card, card.name);',
  'JS Scope§Scope decides where a variable can be seen. let and const stay inside their { } block, var lives in the whole function, and globals are seen everywhere.§let a = "outside";\n{ let a = "inside"; console.log(a); }\nconsole.log(a);',
  "JS Dates§A Date holds one moment in time. Read its parts with getFullYear(), getMonth() (0 to 11), getDate() and getDay().§const d = new Date(2026, 0, 26);\nconsole.log(d.getFullYear(), d.getMonth(), d.getDate());",
  "JS Arrays§An array is an ordered list that starts at index 0. Tools: push, pop, length, indexOf, includes, sort, slice, and map, filter, reduce.§const n = [1, 2, 3, 4];\nconsole.log(n.map(x => x * 2), n.filter(x => x > 2), n.reduce((a, b) => a + b));",
  "JS Sets§A Set stores unique values only, so duplicates are ignored. Use add, has, delete and size.§const s = new Set([1, 2, 2, 3]);\ns.add(4);\nconsole.log(s.size, s.has(2), [...s]);",
  'JS Maps§A Map stores key-value pairs where keys can be any type, and it remembers the order. Use set, get, has and size.§const m = new Map();\nm.set("CSE", 120).set("ECE", 90);\nconsole.log(m.get("CSE"), m.size);',
  'JS Iterations§Anything you can loop over is iterable: arrays, strings, Sets and Maps. for...of gives values, for...in gives object keys, forEach runs a function per item.§for (const ch of "CODE") console.log(ch);\nfor (const k in { a: 1, b: 2 }) console.log(k);',
  "JS Math§The Math object has ready tools: round, floor, ceil, max, min, sqrt, pow, abs and random (from 0 up to, but not including, 1).§console.log(Math.round(4.6), Math.max(3, 9, 5), Math.sqrt(81), Math.floor(Math.random() * 6) + 1);",
  'JS RegExp§A regular expression describes a text pattern. test() checks, match() finds and replace() changes. Flags: g means all matches, i ignores case.§console.log(/\\d+/.test("room 42"), "a1b22".match(/\\d+/g));',
  'JS Data Types§Primitive types: string, number, boolean, null, undefined, bigint, symbol. Everything else (arrays, objects, functions) is an object. typeof shows the type.§console.log(typeof "a", typeof 1, typeof true, typeof null, typeof [], typeof undefined);',
  'JS Errors§try runs risky code, catch handles an error and finally always runs. throw creates your own error. This stops a program from crashing.§try {\n  throw new Error("Oops!");\n} catch (e) {\n  console.log("Caught:", e.message);\n}',
  'JS Debugging§Debugging is hunting for bugs. Use console.log to inspect values, breakpoints in the browser’s Sources tab to pause the code, and the debugger keyword.§const price = 100, qty = 3;\nconsole.log("price:", price, "qty:", qty, "total:", price * qty);',
  "JS Style Guide§Readable code is good code: meaningful camelCase names, spaces around operators, 2-space indents, const by default, and comments that explain why.§const studentCount = 30; // camelCase\nconsole.log(studentCount + 1);",
  'JS Reference§The JavaScript reference lists every method and property with examples. Bookmark MDN and javascript.info (see the Reference Books page).§console.log([1, 2, 3].includes(2), "abc".at(-1));',
  'JS Projects§Small projects turn theory into skill: a counter, a to-do list, a quiz, a calculator. Build the logic first, then connect it to the page.§let count = 0;\nconst up = () => ++count;\nup(); up();\nconsole.log("Counter:", count);',
  "JS Versions§ECMAScript (ES) is the official standard. ES6 (2015) added let, const, arrow functions, classes and promises. New versions arrive every year.§const [a, ...rest] = [1, 2, 3];\nconsole.log(a, rest, `a is ${a}`);",
  'JS HTML DOM§The DOM is the page seen as a tree of objects. JavaScript can find elements, change text and styles, and add or remove parts of the page.§const p = document.createElement("p");\np.textContent = "Hello DOM";\nconsole.log(p.outerHTML);',
  'JS HTML Events§Events are things that happen: click, keydown, submit, load. addEventListener says “when this happens, run this function”.§const b = document.createElement("button");\nb.addEventListener("click", () => console.log("Clicked!"));\nb.click();',
  'JS HTML First§“HTML first” means building the structure in HTML and CSS, then using JavaScript only to improve it. Pages stay fast and easy to use.§console.log("Structure (HTML) -> Style (CSS) -> Behaviour (JS)");',
  "JS Window API§window is the browser itself. It gives you location, history, innerWidth, localStorage and timers. Every global lives on window.§console.log(window.innerWidth > 0, typeof window.location.href);",
  'JS Fetch API§fetch() asks a server for data and returns a Promise. Use await and .json() to read the answer, and always handle failures.§try {\n  const r = await fetch("https://api.github.com/zen");\n  console.log(await r.text());\n} catch (e) { console.log("Network blocked in this demo"); }',
  'JS JSON§JSON is a text format for data. JSON.stringify turns an object into text and JSON.parse turns text back into an object.§const t = JSON.stringify({ name: "Asha", sem: 3 });\nconsole.log(t, JSON.parse(t).name);',
  'JS Web API§Browsers give JavaScript many extra APIs: Geolocation, Canvas, Web Storage, Notifications, Clipboard and Web Workers. Check support first.§console.log("fetch" in window, "localStorage" in window, "Notification" in window);',
  'JS Temporal§Temporal is the modern, safer replacement for Date, with proper time zones. It is arriving in browsers, so check support before using it.§console.log(typeof Temporal === "undefined" ? "Temporal not supported here yet" : "Temporal is ready");',
  "JS Functions (Advanced)§Advanced functions: default and rest parameters, closures (a function that remembers outer variables), callbacks and higher-order functions.§const counter = () => { let c = 0; return () => ++c; };\nconst next = counter();\nnext();\nconsole.log(next());",
  "JS Objects (Advanced)§Advanced objects: destructuring, spread, getters and setters, Object.keys and Object.entries, and prototypes (objects borrowing from objects).§const { a, ...r } = { a: 1, b: 2, c: 3 };\nconsole.log(a, r, Object.entries(r));",
  'JS Classes§A class is a blueprint for objects. constructor sets up values, methods add actions, extends inherits from another class and super calls the parent.§class Pet {\n  constructor(n) { this.n = n; }\n  speak() { return this.n + " makes a sound"; }\n}\nclass Owl extends Pet { speak() { return this.n + " hoots"; } }\nconsole.log(new Owl("Hoot").speak());',
  'JS Asynchronous§Slow tasks (network, timers) must not freeze the page. Callbacks, Promises and async/await let code wait without blocking.§const wait = ms => new Promise(r => setTimeout(r, ms));\nconsole.log("start");\nawait wait(300);\nconsole.log("after 300 ms");',
  'JS Modules§Modules split code into files. export shares things and import brings them in. Each module has its own scope, which avoids name clashes.§console.log("In files: export const x = 1;  then  import { x } from ./a.js");',
  'JS Meta & Proxy§A Proxy wraps an object and intercepts reading, writing and more. Reflect and Symbol are the other tools of metaprogramming.§const p = new Proxy({}, { get: (t, k) => "magic " + String(k) });\nconsole.log(p.spell);',
  "JS Typed Arrays§Typed arrays hold raw numbers of one exact type (Uint8Array, Float32Array) in fixed memory. They are fast, so images, audio and files use them.§const u = new Uint8Array([100, 200, 300]);\nconsole.log(u, u.length);",
  'JS DOM Navigation§From any element you can walk the tree: parentNode, children, firstElementChild, nextElementSibling and closest().§const ul = document.createElement("ul");\nul.innerHTML = "<li>A</li><li>B</li>";\nconsole.log(ul.firstElementChild.textContent, ul.children.length);',
  'JS Graphics§The canvas element lets JavaScript draw shapes, text and images, and SVG draws sharp vector graphics. Charts and games are built with them.§const c = document.createElement("canvas");\nconsole.log(!!c.getContext("2d"));',
  "JS AJAX§AJAX means updating part of a page with server data without reloading it. It began with XMLHttpRequest; today we use fetch.§console.log(typeof XMLHttpRequest, typeof fetch);",
  'JS jQuery§jQuery is an older library that made DOM work shorter, like $("p").hide(). Modern JavaScript now does most of that natively.§console.log(document.querySelectorAll("p").length >= 0);',
  'JS JSONP§JSONP was an old trick to load data from another site through a script tag. It is unsafe and has been replaced by CORS with fetch.§console.log("Use fetch + CORS instead of JSONP");',
  'JS Examples§Practice makes perfect. Change the numbers, break things on purpose and fix them. Finish this last lesson to complete the course!§const students = ["Asha", "Ravi", "Meera"];\nstudents.forEach((w, i) => console.log(i + 1 + ". " + w));'
].map((x) => {
  const [t, p, c] = x.split("§");
  return { t, p, c };
});
const JBK = [["Eloquent JavaScript", "Marijn Haverbeke · a free online book that teaches programming with JavaScript.", "https://eloquentjavascript.net"], ["MDN Web Docs: JavaScript", "Mozilla · the most trusted reference for every method and property.", "https://developer.mozilla.org/en-US/docs/Web/JavaScript"], ["The Modern JavaScript Tutorial", "javascript.info · clear lessons from basics to advanced topics.", "https://javascript.info"], ["You Don’t Know JS", "Kyle Simpson · a deep-dive book series, free on GitHub.", "https://github.com/getify/You-Dont-Know-JS"], ["JavaScript: The Good Parts", "Douglas Crockford · a classic short book on writing clean JavaScript.", ""], ["Head First JavaScript Programming", "Eric Freeman & Elisabeth Robson · a friendly, picture-rich beginner book.", ""]];
function sandboxBoot() {
  addEventListener("message", async (e) => {
    const { id, code } = e.data || {};
    const out = [];
    const f = (a) => a.map((x) => typeof x === "string" ? x : (() => {
      try {
        return JSON.stringify(x) ?? String(x);
      } catch {
        return String(x);
      }
    })()).join(" ");
    const con = { log: (...a) => out.push(f(a)), error: (...a) => out.push("Error: " + f(a)), warn: (...a) => out.push(f(a)) };
    try {
      await new (Object.getPrototypeOf(async function() {
      })).constructor("console", code)(con);
      await new Promise((r) => setTimeout(r, 600));
    } catch (err) {
      out.push("Error: " + err.message);
    }
    e.source.postMessage({ id, out: out.join("\n") }, "*");
  });
}
function run(code) {
  return new Promise((res) => {
    const id = Math.random().toString(36).slice(2), fr = document.createElement("iframe");
    fr.setAttribute("sandbox", "allow-scripts");
    fr.style.cssText = "position:fixed;left:-9999px;top:0;width:400px;height:300px;border:0";
    const end = (o) => {
      clearTimeout(t);
      removeEventListener("message", on);
      fr.remove();
      res(o);
    }, on = (e) => {
      if (e.source === fr.contentWindow && e.data && e.data.id === id) end(e.data.out);
    }, t = setTimeout(() => end("Error: Stopped. Your program ran for more than 4 seconds."), 4e3);
    addEventListener("message", on);
    fr.onload = () => fr.contentWindow.postMessage({ id, code }, "*");
    fr.srcdoc = "<script>(" + sandboxBoot.toString() + ")()<\/script>";
    document.body.append(fr);
  });
}
const GEN = "Make your own version of the example above (change the values or names) and run it without errors.";
const JP = { 0: ["Print your own name with console.log.", /console\.log\s*\(/], 3: ["Print two different lines about your department.", /console\.log[\s\S]*console\.log/], 4: ["Make a const called college and a let called year, then print both.", /const\s+college[\s\S]*let\s+year/], 5: ["Print the result of 17 % 5 and 3 ** 2.", /%[\s\S]*\*\*/], 6: ['Write if / else that prints "Pass" when marks is 40 or more, otherwise "Fail".', /if\s*\([\s\S]*else/], 7: ["Use a loop to print the numbers 1 to 10.", /for\s*\(|while\s*\(/], 8: ["Print your name in uppercase, then its length.", /toUpperCase[\s\S]*length|length[\s\S]*toUpperCase/], 10: ["Write a function square(n) that returns n × n, then print square(6).", /square/], 12: ["Make an object for yourself with name and dept, then print the name.", /\{[\s\S]*name[\s\S]*dept/], 15: ["Make an array of 4 subjects and print each one with map or forEach.", /map\s*\(|forEach\s*\(/], 16: ["Make a Set from [1, 1, 2, 3, 3] and print its size.", /new\s+Set/], 38: ["Write a class Student with a method intro() and call it.", /class\s+Student[\s\S]*intro/] };
JL.forEach((l, i) => {
  const e = JP[i];
  l.k = e ? e[0] : GEN;
  l.x = e ? e[1] : null;
});
const CSEC = [["C basics", 0], ["Decisions and loops", 9], ["Arrays, strings and input", 14], ["Functions and pointers", 17], ["Structs, files and memory", 20]];
const CL = String.raw`C Home and Intro§C is a fast, small language from 1972. Operating systems, phones and robots use it. Think of C as a recipe where you tell the computer every step, with no guessing.§#include <stdio.h>

int main() {
  printf("Hello, CodeLoop!\n");
  return 0;
}§Print a line with your own name using printf.§printf\s*\(\s*".*"
@@
C Get Started§Every C program starts at main(), like the front door of a house. #include <stdio.h> lets you use printf. A compiler turns your text into a program the computer can run.§#include <stdio.h>

int main() {
  printf("I started!\n");
  return 0;
}§Write a main() function that ends with return 0;§int\s+main\s*\([\s\S]*return\s+0
@@
C Syntax§Every instruction ends with ; (like a full stop). Braces { } hold a group of instructions. C is strict about spelling and capital letters.§#include <stdio.h>

int main() {
  printf("One\n");
  printf("Two\n");
  return 0;
}§Print two lines using two printf calls.§printf[\s\S]*printf
@@
C Output§printf shows text. \n jumps to a new line. %d shows a whole number, %f a decimal, %c one letter and %s a word.§#include <stdio.h>

int main() {
  printf("Age: %d\n", 18);
  printf("Pi: %f\n", 3.14);
  return 0;
}§Print your age using %d.§printf\s*\([^;]*%d
@@
C Comments§A comment is a note for humans. // covers one line and /* ... */ covers many. The computer ignores comments.§#include <stdio.h>

int main() {
  // This line is ignored
  printf("Comments are notes\n");
  return 0;
}§Add one // comment and one printf.§//[\s\S]*printf|printf[\s\S]*//
@@
C Variables§A variable is a labelled box that holds a value. int age = 10; makes a box named age and puts 10 inside.§#include <stdio.h>

int main() {
  int age = 10;
  printf("%d\n", age);
  return 0;
}§Create an int called marks and print it.§int\s+marks[\s\S]*printf
@@
C Data Types§int holds whole numbers, double holds decimals, char holds one letter in single quotes like 'A'. Each type is a different shaped box.§#include <stdio.h>

int main() {
  int n = 5;
  double d = 2.5;
  char c = 'A';
  printf("%d %f %c\n", n, d, c);
  return 0;
}§Declare one int, one double and one char, and print them.§int[\s\S]*double[\s\S]*char
@@
C Constants and Type Conversion§const makes a box whose value can never change. Mixing int and decimals converts types; (double)a changes a into a decimal.§#include <stdio.h>

int main() {
  const int DAYS = 7;
  printf("%d\n", DAYS);
  return 0;
}§Declare const int WEEKS = 4 and print it.§const\s+int\s+\w+
@@
C Operators§+ - * / % do maths. == != < > compare. && || ! join conditions. With ints, 7 / 2 is 3 and 7 % 2 is 1 (the remainder).§#include <stdio.h>

int main() {
  printf("%d %d\n", 7 / 2, 7 % 2);
  return 0;
}§Print 17 % 5 and 3 * 4.§17\s*%\s*5
@@
C If...Else§if runs code only when a condition is true. else runs when it is not. Like: if it rains take an umbrella, else wear a cap.§#include <stdio.h>

int main() {
  int marks = 75;
  if (marks >= 40) printf("Pass\n");
  else printf("Fail\n");
  return 0;
}§Print Pass when marks is 40 or more, otherwise Fail.§if\s*\([\s\S]*else
@@
C Switch§switch picks one path from many exact values. break stops it falling into the next case, and default handles everything else.§#include <stdio.h>

int main() {
  int day = 2;
  switch (day) {
    case 1: printf("Mon\n"); break;
    case 2: printf("Tue\n"); break;
    default: printf("Other\n");
  }
  return 0;
}§Write a switch on a number with case 1 and a default.§switch\s*\([\s\S]*case[\s\S]*default
@@
C While Loop§A while loop repeats while its condition stays true. Like climbing stairs until you reach the top.§#include <stdio.h>

int main() {
  int i = 1;
  while (i <= 3) {
    printf("%d\n", i);
    i++;
  }
  return 0;
}§Use a while loop to print 1 to 5.§while\s*\(
@@
C For Loop§A for loop packs start, condition and step in one line: for (start; keep going while; step).§#include <stdio.h>

int main() {
  for (int i = 1; i <= 3; i++) {
    printf("Round %d\n", i);
  }
  return 0;
}§Use a for loop to print 1 to 10.§for\s*\(
@@
C Break and Continue§break leaves a loop at once. continue skips the rest of this turn and goes to the next.§#include <stdio.h>

int main() {
  for (int i = 1; i <= 5; i++) {
    if (i == 3) break;
    printf("%d\n", i);
  }
  return 0;
}§Write a loop that uses break.§break\s*;
@@
C Arrays§An array is a row of boxes of the same type, counted from 0. int a[3] has boxes a[0], a[1], a[2].§#include <stdio.h>

int main() {
  int a[3] = {10, 20, 30};
  for (int i = 0; i < 3; i++) printf("%d\n", a[i]);
  return 0;
}§Make an int array of 5 numbers and print it with a loop.§int\s+\w+\[\d*\][\s\S]*for
@@
C Strings§A string is an array of chars that ends with a hidden 0. Print it with %s. Use string.h for strlen and strcpy.§#include <stdio.h>

int main() {
  char name[] = "Asha";
  printf("Hi %s\n", name);
  return 0;
}§Make a char array holding your name and print it with %s.§char\s+\w+\[\d*\]\s*=[\s\S]*%s
@@
C User Input§scanf reads what the user types. The & sends the box’s address so scanf can fill it.§#include <stdio.h>

int main() {
  int n;
  scanf("%d", &n);
  printf("Double: %d\n", n * 2);
  return 0;
}§Read an int with scanf and print it doubled.§scanf\s*\([^;]*&
@@
C Pointers§Every box has an address, like a house number. A pointer is a box that stores an address. &x gets the address and *p reads what is there.§#include <stdio.h>

int main() {
  int x = 5;
  int *p = &x;
  printf("%d\n", *p);
  return 0;
}§Make an int x, a pointer p to it, and print *p.§int\s*\*\s*\w+\s*=\s*&
@@
C Functions§A function is a named recipe you can reuse. It can take inputs (parameters) and give back one result with return.§#include <stdio.h>

int add(int a, int b) {
  return a + b;
}

int main() {
  printf("%d\n", add(2, 3));
  return 0;
}§Write int square(int n) that returns n * n and call it in main.§int\s+square\s*\([\s\S]*return
@@
C Recursion§Recursion is a function that calls itself, like two mirrors facing each other. It needs a stopping rule.§#include <stdio.h>

int fact(int n) {
  if (n <= 1) return 1;
  return n * fact(n - 1);
}

int main() {
  printf("%d\n", fact(5));
  return 0;
}§Write a recursive function called factorial.§factorial\s*\([\s\S]*factorial\s*\(
@@
C Structures§A struct bundles different boxes into one, like a student ID card with a name and marks.§#include <stdio.h>

struct Student {
  char name[20];
  int marks;
};

int main() {
  struct Student s = {"Ravi", 88};
  printf("%s %d\n", s.name, s.marks);
  return 0;
}§Make a struct Student with name and marks, then print one.§struct\s+\w+\s*\{
@@
C Files§fopen opens a file ("w" write, "r" read), fprintf writes into it and fclose closes it. Always close what you open.§#include <stdio.h>

int main() {
  FILE *f = fopen("note.txt", "w");
  fprintf(f, "Hello file\n");
  fclose(f);
  return 0;
}§Write a line into a file using fopen with "w" and fclose.§fopen\s*\([^;]*"w"[\s\S]*fclose
@@
C Memory Management§malloc asks the computer for boxes while the program runs, and free gives them back. Forgetting free is a memory leak.§#include <stdio.h>
#include <stdlib.h>

int main() {
  int *a = malloc(3 * sizeof(int));
  a[0] = 7;
  printf("%d\n", a[0]);
  free(a);
  return 0;
}§Use malloc for 5 ints, then free it.§malloc\s*\([\s\S]*free\s*\(
@@
C Errors and Debugging§Bugs are normal. Check that a pointer is not NULL before using it, test small inputs, and print values (printf debugging) to see what is happening.§#include <stdio.h>
#include <stdlib.h>

int main() {
  int *p = malloc(sizeof(int));
  if (p == NULL) { printf("No memory\n"); return 1; }
  *p = 9;
  printf("%d\n", *p);
  free(p);
  return 0;
}§Check a pointer against NULL before using it.§NULL`.split("\n@@\n").map((x) => {
  const [t, p, c, k, r] = x.trim().split("§");
  return { t, p, c, k, x: new RegExp(r) };
});
const CBK = [["The C Programming Language", "Kernighan & Ritchie · the classic short book by the creators of C.", ""], ["Let Us C", "Yashavant Kanetkar · a popular beginner book in Indian colleges.", ""], ["C Programming: A Modern Approach", "K. N. King · thorough and clear, with many exercises.", ""], ["Beej’s Guide to C Programming", "Brian Hall · a free online guide.", "https://beej.us/guide/bgc/"], ["W3Schools C Tutorial", "Short lessons to read alongside CodeLoop.", "https://www.w3schools.com/c/"]];
const LG = { js: { n: "JavaScript", L: JL, SEC: JSEC, js: 1 }, c: { n: "C", L: CL, SEC: CSEC } };
let U = null, P = { d: { js: [], c: [] } }, PR = [], col = null;
const S = { v: "learn", lg: "js", c: { js: 0, c: 0 }, code: {}, out: {}, res: {}, rf: null, pt: "arch", fo: 0 };
const savep = (lg, i) => api("/progress", { method: "POST", body: { lang: LG[lg].n, seq: i, title: LG[lg].L[i].t } });
const mapProj = (p) => ({ id: p.project_id, title: p.title, desc: p.description, tags: p.tags || "", link: p.link || "", code: p.code_text || "", fn: p.code_name || "", by: p.author, uid: p.user_id, ts: new Date(p.created_at).getTime(), d: { dp: p.department, sm: p.semester, dv: p.division, sub: p.subject, ty: p.project_type, gd: p.guide, tm: p.team_members } });
async function loadPR() {
  const r = await api("/projects");
  if (Array.isArray(r)) PR = r.map(mapProj);
  S.rf && S.rf();
}
const store = { async add(p) {
  const r = await api("/projects", { method: "POST", body: { title: p.title, description: p.desc, tags: p.tags, link: p.link, code_text: p.code, code_name: p.fn, division: p.d.dv, subject: p.d.sub, project_type: p.d.ty, guide: p.d.gd, team_members: p.d.tm } });
  if (r.error) throw new Error(r.error);
  await loadPR();
}, async del(id) {
  await api("/projects/" + id, { method: "DELETE" });
  await loadPR();
} };
const DEP = ["CSE", "ECE", "EEE", "Mechanical", "Civil", "Other"], SEM = ["1", "2", "3", "4", "5", "6", "7", "8"], ROLES = ["Student", "Senior", "Faculty"];
// Focus Mode: voluntary browser-based distraction detection.
const focusMode = { active: false, count: 0, last: 0, full: false };
function updateFocus() {
  const button = document.getElementById("focus-toggle");
  const status = document.getElementById("focus-status");
  if (button) button.textContent = focusMode.active ? "Exit Focus Mode" : "Start Focus Mode";
  if (status) status.textContent = focusMode.active ? `Focus Mode ON | Warnings: ${focusMode.count}` : "Focus Mode OFF";

  // Practice code can only be edited while Focus Mode is active.
  document.querySelectorAll("[data-focus-editor='true']").forEach((editor) => {
    editor.readOnly = !focusMode.active;
    editor.setAttribute("aria-disabled", String(!focusMode.active));
    editor.placeholder = focusMode.active
      ? "// Write your own code here"
      : "Start Focus Mode to unlock the code editor.";
  });
}
function showFocusRequiredWarning() {
  const notice = document.getElementById("focus-notice");
  if (!notice) return;
  notice.textContent = "Please turn ON Focus Mode before writing or running practice code.";
  notice.hidden = false;
  notice.setAttribute("role", "alert");
}
function focusWarning(message) {
  if (!focusMode.active) return;
  // A tab switch can trigger several events; count it only once.
  if (Date.now() - focusMode.last < 1000) return;
  focusMode.last = Date.now();
  focusMode.count++;
  const notice = document.getElementById("focus-notice");
  notice.textContent = message + ` (Warnings: ${focusMode.count})`;
  notice.hidden = false;
  updateFocus();
}
async function stopFocus() {
  const wasActive = focusMode.active;
  focusMode.active = false;
  focusMode.full = false;
  const notice = document.getElementById("focus-notice");
  if (notice) notice.hidden = true;
  updateFocus();
  if (wasActive && document.fullscreenElement) {
    try { await document.exitFullscreen(); } catch (error) { console.warn(error); }
  }
}
async function toggleFocus() {
  if (focusMode.active) { await stopFocus(); return; }
  focusMode.active = true;
  focusMode.count = 0;
  focusMode.last = 0;
  updateFocus();
  try {
    await document.documentElement.requestFullscreen();
    if (focusMode.active) focusMode.full = !!document.fullscreenElement;
    else if (document.fullscreenElement) await document.exitFullscreen();
  } catch (error) {
    const notice = document.getElementById("focus-notice");
    notice.textContent = "Full screen is unavailable. Tab-switch detection is still active.";
    notice.hidden = false;
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) focusWarning("You switched away from CodeLoop. Please return to your work.");
});
window.addEventListener("blur", () => focusWarning("CodeLoop lost window focus. Please stay on your work."));
document.addEventListener("fullscreenchange", () => {
  if (focusMode.active && focusMode.full && !document.fullscreenElement) {
    focusMode.full = false;
    focusWarning("You exited full screen. You can continue or restart Focus Mode.");
  }
});
// Block external links and new-tab link clicks inside CodeLoop only.
function blockFocusLink(event) {
  if (!focusMode.active || !(event.target instanceof Element)) return;
  const link = event.target.closest("a[href]");
  if (link && (link.origin !== location.origin || link.target === "_blank" || event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1)) {
    event.preventDefault();
    event.stopPropagation();
    focusWarning("Links that leave CodeLoop are disabled during Focus Mode.");
  }
}
for (const type of ["click", "auxclick", "contextmenu"]) document.addEventListener(type, blockFocusLink, true);

const app = $("#app");
function render(k) {
  if (!U && focusMode.active) stopFocus();
  S.rf = null;
  const y = scrollY;
  app.replaceChildren(U ? shell() : auth());
  updateFocus();
  scrollTo(0, k ? y : 0);
}
async function login(u) {
  U = u;
  P = { d: { js: [], c: [] } };
  const pr = await api("/progress");
  if (Array.isArray(pr)) pr.forEach((x) => {
    const k = x.lang === "C" ? "c" : "js";
    if (!P.d[k].includes(x.seq)) P.d[k].push(x.seq);
  });
  S.v = "learn";
  S.dql = 0;
  S.hkl = 0;
  render();
}
function auth() {
  let m = "up";
  const w = h("div", { class: "au" });
  const draw = () => {
    const f = {};
    const fld = (k, l, t, o) => {
      const i = o ? h("select", {}, o.map((x) => h("option", { textContent: x }))) : h("input", { type: t || "text" });
      f[k] = i;
      return h("label", {}, l, i);
    };
    const er = h("p", { class: "er" });
    const go = async () => {
      er.textContent = "";
      const em = f.em.value.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(em) || f.pw.value.length < 6) {
        er.textContent = "Enter a valid email and a password of 6 or more characters.";
        return;
      }
      if (m === "up" && !f.nm.value.trim()) {
        er.textContent = "Please enter your name.";
        return;
      }
      const body = m === "up" ? { name: f.nm.value, email: em, password: f.pw.value, department: f.dp.value, semester: f.sm.value, role: f.ro.value } : { email: em, password: f.pw.value };
      const r = await api(m === "up" ? "/signup" : "/login", { method: "POST", body });
      if (r.error) {
        er.textContent = r.error;
        return;
      }
      localStorage.setItem("token", r.token);
      login({ id: r.user.id, nm: r.user.name, ro: r.user.role, em, dp: r.user.department, sm: r.user.semester });
    };
    const tab = (k, l) => h("button", { class: "chip" + (m === k ? " on" : ""), textContent: l, on: { click: () => {
      m = k;
      draw();
    } } });
    w.replaceChildren(
      h("div", { class: "hero" }, h("span", { innerHTML: LOGO }), h("h1", { textContent: "CodeLoop" }), h("p", { textContent: "Learn. Build. Loop." })),
      h(
        "div",
        { class: "cd" },
        h("div", { class: "tabs" }, tab("in", "Sign in"), tab("up", "Sign up")),
        m === "up" ? [fld("nm", "Full name"), fld("dp", "Department", 0, DEP), fld("sm", "Semester", 0, SEM), fld("ro", "I am a", 0, ROLES)] : "",
        fld("em", "Email", "email"),
        fld("pw", "Password", "password"),
        er,
        h("button", { class: "b", textContent: m === "up" ? "Create my account" : "Sign in", on: { click: go } })
      ),
      h("p", { class: "mu", textContent: "Accounts and posts are saved in the CodeLoop database." })
    );
  };
  draw();
  return w;
}
function shell() {
  const nav = [["learn", "Tutorials"], ["proj", "Projects"], ["forum", "Doubt Forum"], ["hack", "Hackathon Alerts"], ["books", "Reference Books"]];
  const lc = (k, l) => h("button", { class: "chip" + (S.lg === k ? " on" : ""), textContent: l, on: { click: () => {
    S.lg = k;
    render();
  } } });
  return h(
    "div",
    {},
    h(
      "header",
      { class: "top" },
      h("b", { class: "br" }, h("span", { innerHTML: LOGO }), "CodeLoop"),
      h("nav", {}, nav.map(([k, l]) => h("button", { class: "nv" + (S.v === k ? " on" : ""), textContent: l, on: { click: () => {
        S.v = k;
        S.dql = 0;
        S.hkl = 0;
        render();
      } } }))),
      h("span", { class: "us", textContent: U.nm + " · " + (U.ro || "Student") + " · " + U.dp }),
      h("button", { id: "focus-toggle", class: "b g", textContent: "Start Focus Mode", on: { click: toggleFocus } }),
      h("span", { id: "focus-status", class: "us", role: "status" }),
      h("p", { id: "focus-notice", class: "er", hidden: true, role: "alert" }),
      h("button", { class: "b g", textContent: "Log out", on: { click: () => {
        localStorage.removeItem("token");
        U = null;
        render();
      } } })
    ),
    S.v === "learn" ? h("div", { class: "tb" }, "Language:", lc("js", "JavaScript"), lc("c", "C"), ["HTML", "CSS", "Python", "Java"].map((x) => h("button", { class: "chip", disabled: true, title: "Coming soon", textContent: x + " (soon)" }))) : "",
    h("main", {}, { learn, proj: projs, forum, hack, books }[S.v]())
  );
}
const win = (t, x) => h("div", { class: "win" }, h("div", { class: "wh" }, h("i"), h("i"), h("i"), h("b", { textContent: t })), h("pre", { class: "out", textContent: x }));
async function cRun(code, input) {
  const r = await api("/run-c", { method: "POST", body: { code, input } });
  if (!r || r.error) return "Error: " + (r && r.error || "No answer from the server");
  if (r.compile_error) return "Compiler errors:\n" + r.compile_error;
  return ((r.stdout || "") + (r.stderr ? "\n" + r.stderr : "")).trim() || "(the program printed nothing)";
}
function learn() {
  const g = LG[S.lg], Ls = g.L, dn = P.d[S.lg], i = S.c[S.lg], c = Ls[i], k = S.lg + i, un = (j) => j === 0 || dn.includes(j - 1) || dn.includes(j), go = (j) => {
    S.c[S.lg] = j;
    render();
  };
  const side = h(
    "div",
    { class: "cd sd" },
    h("h3", { textContent: g.n + " tutorial" }),
    h("div", { class: "bar" }, h("i", { style: "width:" + dn.length / Ls.length * 100 + "%" })),
    h("p", { class: "mu", textContent: dn.length + " of " + Ls.length + " lessons finished" }),
    Ls.map((x, j) => [g.SEC.find((s) => s[1] === j) ? h("div", { class: "sec", textContent: g.SEC.find((s) => s[1] === j)[0] }) : "", h("button", { class: "ch" + (j === i ? " on" : ""), disabled: !un(j), textContent: (dn.includes(j) ? "✓ " : un(j) ? "" : "🔒 ") + x.t, on: { click: () => go(j) } })])
  );
  const pm = h("p", { class: "er" }), bl = (e, m) => {
    e.preventDefault();
    pm.textContent = m;
  }, NP = "Pasting is turned off in practice. Please type the code yourself.", ed = (key, val, lock) => {
    const isPracticeEditor = lock === "p";
    const t = h("textarea", {
      class: "ed",
      spellcheck: false,
      autocomplete: "off",
      value: S.code[key] ?? val,
      readOnly: isPracticeEditor ? !focusMode.active : true,
      placeholder: isPracticeEditor && !focusMode.active
        ? "Start Focus Mode to unlock the code editor."
        : "",
      on: {
        paste: (e) => lock === "p" && bl(e, NP),
        drop: (e) => lock === "p" && bl(e, NP),
        beforeinput: (e) => lock === "p" && /^insertFrom(Paste|Drop|Yank)/.test(e.inputType) && bl(e, NP),
        copy: (e) => lock === "e" && bl(e, "Copying the example is turned off. Read it, then type your own version."),
        cut: (e) => lock === "e" && bl(e, "Cutting is turned off on the example."),
        contextmenu: (e) => lock && e.preventDefault(),
        focus: () => isPracticeEditor && !focusMode.active && showFocusRequiredWarning(),
        click: () => isPracticeEditor && !focusMode.active && showFocusRequiredWarning(),
        input: (e) => {
          if (isPracticeEditor && !focusMode.active) {
            e.target.value = S.code[key] ?? val;
            showFocusRequiredWarning();
            return;
          }
          S.code[key] = e.target.value;
        },
        keydown: (e) => {
          if (isPracticeEditor && !focusMode.active) {
            e.preventDefault();
            showFocusRequiredWarning();
            return;
          }
          if (e.key === "Tab") {
            e.preventDefault();
            const t2 = e.target;
            t2.setRangeText("  ", t2.selectionStart, t2.selectionEnd, "end");
            S.code[key] = t2.value;
          }
        }
      }
    });
    if (isPracticeEditor) t.setAttribute("data-focus-editor", "true");
    return t;
  };
  const ex = ed(k + "e", c.c, "e"), pe = ed(k + "p", "// Write your own code here\n", "p"), si = h("textarea", { class: "ed", rows: 2, style: "min-height:48px", placeholder: "Program input for scanf (optional, one value per line)", value: S.code[k + "i"] || "", on: { input: (e) => S.code[k + "i"] = e.target.value } });
  const runEx = async () => {
    const code = ex.value;
    S.code[k + "e"] = code;
    S.out[k] = g.js ? "Running…" : "Compiling…";
    render(1);
    S.out[k] = g.js ? await run(code) : await cRun(code, S.code[k + "i"] || "");
    render(1);
  }, runP = async () => {
    if (!focusMode.active) {
      showFocusRequiredWarning();
      return;
    }
    const code = pe.value;
    S.code[k + "p"] = code;
    S.out[k + "p"] = g.js ? "Running…" : "Compiling…";
    render(1);
    S.out[k + "p"] = g.js ? await run(code) : await cRun(code, S.code[k + "i"] || "");
    render(1);
  };
  const chk = async () => {
    if (!focusMode.active) {
      showFocusRequiredWarning();
      return;
    }
    const code = pe.value;
    S.code[k + "p"] = code;
    let m = "";
    if (code.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "").trim().length < 8) m = "Write some code first.";
    else if (g.js) {
      const o = await run(code);
      S.out[k + "p"] = o;
      const e = o.split("\n").find((l) => l.startsWith("Error:"));
      if (e) m = "Your code has an error. " + e;
      else if (c.x ? !c.x.test(code) : code.trim() === c.c.trim()) m = c.x ? "Almost! Use what this lesson taught. " + c.k : "Change the example so it is your own version.";
    } else if (!g.js && await (async () => {
      const o = await cRun(code, S.code[k + "i"] || "");
      S.out[k + "p"] = o;
      return o.startsWith("Compiler errors:");
    })()) m = "Your C code does not compile. Read the messages in the output window.";
    else if (!/main\s*\(/.test(code) || (code.match(/{/g) || []).length !== (code.match(/}/g) || []).length) m = "A C program needs main() and matching { } braces.";
    else if (!c.x.test(code)) m = "Almost! Use what this lesson taught. " + c.k;
    S.res[k] = m || "ok";
    if (!m && !dn.includes(i)) {
      dn.push(i);
      savep(S.lg, i);
    }
    render(1);
  };
  const r = S.res[k];
  return h("div", { class: "lg" }, side, h(
    "div",
    {},
    h(
      "div",
      { class: "cd" },
      h("p", { class: "sec", textContent: "Lesson " + (i + 1) + " of " + Ls.length }),
      h("h2", { textContent: c.t }),
      h("p", { textContent: c.p }),
      h("label", {}, "Example: read it, then press Run to see its output", ex),
      h(
        "div",
        { class: "row" },
        h("button", { class: "b", textContent: "Run code", on: { click: runEx } }),
        h("button", { class: "b g", textContent: "Reset", on: { click: () => {
          delete S.code[k + "e"];
          delete S.out[k];
          render(1);
        } } })
      ),
      g.js ? "" : si,
      win("Output", S.out[k] ?? "Press Run code to see the output here."),
      h("div", { class: "pr" }, h("b", { textContent: "Practice: " }), c.k, h("br"), h("span", { class: "mu", textContent: "Write similar code from scratch, without copying the example." })),
      pe,
      pm,
      h("div", { class: "row" }, h("button", { class: "b g", textContent: "Run", on: { click: runP } }), h("button", { class: "b", textContent: "Check my code", on: { click: chk } })),
      win("Practice output", S.out[k + "p"] ?? "Press Run to see your program’s output here."),
      r === "ok" ? h("p", { class: "ok", textContent: "Practice passed. " + (i < Ls.length - 1 ? "The next lesson is unlocked." : "You finished the course!") }) : r ? h("p", { class: "er", textContent: r }) : "",
      h(
        "div",
        { class: "row" },
        i > 0 ? h("button", { class: "b g", textContent: "← Previous", on: { click: () => go(i - 1) } }) : "",
        i < Ls.length - 1 ? h("button", { class: "b", disabled: !un(i + 1), textContent: "Next lesson →", on: { click: () => go(i + 1) } }) : "",
        !dn.includes(i) ? h("span", { class: "mu", textContent: "Pass the practice to unlock the next lesson." }) : ""
      )
    )
  ));
}
function proj() {
  const q = h("input", { type: "search", placeholder: "Search projects, tags, departments…", on: { input: () => list() } }), grid = h("div", { class: "gr" }), msg = h("p", { class: "er" }), fm = {};
  const card = (p) => {
    const code = h("pre", { class: "out", hidden: true, textContent: p.code || "" }), d = p.d || {};
    return h(
      "div",
      { class: "cd" },
      h("h3", { textContent: p.title }),
      h("p", { class: "mu", textContent: "by " + p.by + " · " + new Date(p.ts).toLocaleDateString() }),
      h("div", {}, [d.dp, d.sm && "Sem " + d.sm, d.dv && "Div " + d.dv, d.sub, d.ty].filter(Boolean).map((t) => h("span", { class: "tg", textContent: t }))),
      d.gd || d.tm ? h("p", { class: "mu", textContent: (d.gd ? "Guide: " + d.gd + ". " : "") + (d.tm ? "Team: " + d.tm : "") }) : "",
      h("p", { textContent: p.desc }),
      h("div", {}, (p.tags || "").split(",").map((t) => t.trim()).filter(Boolean).map((t) => h("span", { class: "tg", textContent: "#" + t }))),
      h(
        "div",
        { class: "row" },
        /^https:\/\//.test(p.link || "") ? h("a", { class: "b g", href: p.link, target: "_blank", rel: "noopener noreferrer", textContent: "Open link ↗" }) : "",
        p.code ? h("button", { class: "b g", textContent: "View " + (p.fn || "code"), on: { click: () => code.hidden = !code.hidden } }) : "",
        p.uid === U.id ? h("button", { class: "b g", textContent: "Delete", on: { click: async () => {
          await store.del(p.id);
          list();
        } } }) : ""
      ),
      code
    );
  };
  const list = () => {
    const t = q.value.toLowerCase(), a = PR.filter((p) => ((p.title || "") + (p.tags || "") + (p.desc || "") + JSON.stringify(p.d || {})).toLowerCase().includes(t)).sort((a2, b) => b.ts - a2.ts);
    grid.replaceChildren(...a.length ? a.map(card) : [h("p", { class: "mu", textContent: "No projects yet. Be the first to upload one!" })]);
  };
  S.rf = list;
  loadPR();
  const fl = (o, k, l, el) => {
    o[k] = el;
    return h("label", {}, l, el);
  }, sel = (a) => h("select", {}, a.map((x) => h("option", { textContent: x }))), dt = {};
  const step2 = h("div", { hidden: true }, fl(fm, "t", "Project title", h("input")), fl(fm, "d", "Short description", h("textarea", { rows: 3 })), fl(fm, "g", "Tags (comma separated)", h("input", { placeholder: "javascript, web, iot" })), fl(fm, "l", "Link, e.g. GitHub repo (https://…)", h("input", { type: "url" })), fl(fm, "f", "Code file (optional, up to 80 KB)", h("input", { type: "file" })), msg, h("button", { class: "b", textContent: "Upload to archive", on: { click: async () => {
    const t = fm.t.value.trim(), d = fm.d.value.trim(), l = fm.l.value.trim(), fi = fm.f.files[0];
    if (!t || !d) {
      msg.textContent = "Title and description are required.";
      return;
    }
    if (l && !/^https:\/\//.test(l)) {
      msg.textContent = "The link must start with https://";
      return;
    }
    if (fi && fi.size > 81920) {
      msg.textContent = "The file is larger than 80 KB.";
      return;
    }
    try {
      await store.add({ id: crypto.randomUUID(), title: t, desc: d, tags: fm.g.value, link: l, code: fi ? await fi.text() : "", fn: fi ? fi.name : "", by: dt.nm.value.trim(), uid: U.id, ts: Date.now(), d: { dp: dt.dp.value, sm: dt.sm.value, dv: dt.dv.value.trim(), sub: dt.sub.value.trim(), ty: dt.ty.value, gd: dt.gd.value.trim(), tm: dt.tm.value.trim() } });
      Object.values(fm).forEach((e) => e.value = "");
      msg.textContent = "";
      form.hidden = true;
      step2.hidden = true;
      list();
    } catch {
      msg.textContent = "Upload failed. Please try again.";
    }
  } } }));
  const m1 = h("p", { class: "er" });
  const form = h(
    "div",
    { class: "cd", hidden: true },
    h("h3", { textContent: "Step 1: Tell us about yourself" }),
    fl(dt, "nm", "Your full name", h("input", { value: U.nm })),
    fl(dt, "dp", "Department name", sel(DEP)),
    fl(dt, "sm", "Semester", sel(SEM)),
    fl(dt, "dv", "Division / section", h("input", { placeholder: "e.g. C" })),
    fl(dt, "sub", "Subject / course for this project", h("input", { placeholder: "e.g. Web Technology Lab" })),
    fl(dt, "ty", "Project type", sel(["Mini project", "Lab project", "Hackathon", "Personal project", "Final year project"])),
    fl(dt, "gd", "Faculty guide / mentor", h("input")),
    fl(dt, "tm", "Team members (names, comma separated)", h("input")),
    m1,
    h("button", { class: "b", textContent: "Continue to project details →", on: { click: () => {
      if (!dt.nm.value.trim() || !dt.dv.value.trim() || !dt.sub.value.trim() || !dt.gd.value.trim()) {
        m1.textContent = "Please fill in your name, division, subject and faculty guide.";
        return;
      }
      m1.textContent = "";
      step2.hidden = false;
    } } }),
    h("hr"),
    step2
  );
  dt.dp.value = U.dp;
  dt.sm.value = U.sm;
  list();
  return h("div", {}, h(
    "div",
    { class: "cd" },
    h("h2", { textContent: "Project Archive" }),
    h("p", { class: "mu", textContent: "Share your projects so juniors can learn from them. Anyone signed in can upload and browse." }),
    h("div", { class: "row" }, h("button", { class: "b", textContent: "＋ Upload a project", on: { click: () => form.hidden = !form.hidden } })),
    q
  ), form, grid);
}
function brow() {
  const q = h("input", { type: "search", placeholder: "Search by title, tag, department or subject…", on: { input: () => l() } }), d = h("select", { on: { change: () => l() } }, ["All departments", ...DEP].map((x) => h("option", { textContent: x }))), g = h("div", { class: "gr" });
  const l = () => {
    const t = q.value.toLowerCase(), a = PR.filter((p) => (!d.selectedIndex || (p.d || {}).dp === d.value) && ((p.title || "") + (p.tags || "") + (p.desc || "") + JSON.stringify(p.d || {})).toLowerCase().includes(t));
    g.replaceChildren(...a.length ? a.map((p) => h("div", { class: "cd" }, h("h3", { textContent: p.title }), h("p", { class: "mu", textContent: "by " + p.by + " · " + ((p.d || {}).dp || "") + " · Sem " + ((p.d || {}).sm || "") }), h("p", { textContent: p.desc }), (p.tags || "").split(",").map((t2) => t2.trim()).filter(Boolean).map((t2) => h("span", { class: "tg", textContent: "#" + t2 })), /^https:\/\//.test(p.link || "") ? h("a", { class: "b g", href: p.link, target: "_blank", rel: "noopener noreferrer", textContent: "Open link ↗" }) : "")) : [h("p", { class: "mu", textContent: "No projects match your search. Try another word or department." })]);
  };
  S.rf = l;
  l();
  loadPR();
  return h("div", {}, h("div", { class: "cd" }, h("h2", { textContent: "Browse projects" }), h("div", { class: "row" }, q, d)), g);
}
function projs() {
  const t = (k, l) => h("button", { class: "chip" + (S.pt === k ? " on" : ""), textContent: l, on: { click: () => {
    S.pt = k;
    render();
  } } });
  return h("div", {}, h("div", { class: "row" }, t("arch", "Project Archive"), t("brow", "Browse projects")), S.pt === "arch" ? proj() : brow());
}
let DQ = [];
const who = (a) => a.nm + " · " + a.ro + " · " + a.dp + " · Sem " + a.sm;
const au = (x) => ({ nm: x.name, ro: x.role, dp: x.department, sm: x.semester });
async function loadDQ() {
  const r = await api("/doubts");
  if (Array.isArray(r)) DQ = r.map((q) => ({ id: q.doubt_id, t: q.title, b: q.body, tp: q.topic, g: !!q.wants_guidance, au: au(q), ts: new Date(q.created_at).getTime(), rp: q.replies.map((x) => ({ au: au(x), t: x.body, o: !!x.offered_guidance, ts: new Date(x.created_at).getTime() })) }));
  S.dql = 1;
  render(1);
}
function forum() {
  if (!S.dql) loadDQ();
  const f = {}, er = h("p", { class: "er" }), sel = (a2) => h("select", {}, a2.map((x) => h("option", { textContent: x })));
  f.t = h("input", { placeholder: "e.g. Why does my loop never stop?" });
  f.tp = sel(["JavaScript", "C", "Web", "DSA", "Projects", "Career", "Other"]);
  f.b = h("textarea", { rows: 4, placeholder: "Explain your doubt and what you already tried" });
  f.g = h("input", { type: "checkbox" });
  const post = async () => {
    if (!f.t.value.trim() || !f.b.value.trim()) {
      er.textContent = "Add a title and the details of your doubt.";
      return;
    }
    const r = await api("/doubts", { method: "POST", body: { title: f.t.value.trim(), body: f.b.value.trim(), topic: f.tp.value, wants_guidance: f.g.checked } });
    if (r.error) {
      er.textContent = r.error;
      return;
    }
    await loadDQ();
  };
  const card = (q) => {
    const ta = h("textarea", { rows: 2, placeholder: "Write your answer…" }), rep = async (o) => {
      const t = ta.value.trim();
      if (!o && !t) return;
      const r = await api("/doubts/" + q.id + "/replies", { method: "POST", body: { body: t, offered_guidance: !!o } });
      if (r.error) {
        alert(r.error);
        return;
      }
      await loadDQ();
    };
    return h(
      "div",
      { class: "cd" },
      h("h3", { textContent: q.t }),
      h("p", { class: "mu", textContent: "Asked by " + who(q.au) + " · " + new Date(q.ts).toLocaleDateString() }),
      h("span", { class: "tg", textContent: q.tp }),
      q.g ? h("span", { class: "tg", textContent: "Wants guidance from a senior or faculty" }) : "",
      h("p", { textContent: q.b }),
      q.rp.map((r) => h("div", { class: "pr" }, h("b", { textContent: who(r.au) }), r.o ? h("span", { class: "tg", textContent: "Offered guidance" }) : "", h("br"), r.t)),
      ta,
      h("div", { class: "row" }, h("button", { class: "b", textContent: "Post answer", on: { click: () => rep(0) } }), q.g && U.ro && U.ro !== "Student" ? h("button", { class: "b g", textContent: "Offer guidance", on: { click: () => rep(1) } }) : "")
    );
  };
  const a = DQ.filter((q) => !S.fo || q.g);
  return h(
    "div",
    {},
    h("div", { class: "cd" }, h("h2", { textContent: "Ask a doubt" }), h("p", { class: "mu", textContent: "Students, seniors and faculty can all answer. Your name, role, department and semester are shown with your question." }), h("label", {}, "Title", f.t), h("label", {}, "Topic", f.tp), h("label", {}, "Details", f.b), h("label", { class: "op" }, f.g, "I would like guidance from a senior or faculty"), er, h("button", { class: "b", textContent: "Post doubt", on: { click: post } })),
    h("div", { class: "row" }, h("button", { class: "chip" + (S.fo ? "" : " on"), textContent: "All doubts", on: { click: () => {
      S.fo = 0;
      render();
    } } }), h("button", { class: "chip" + (S.fo ? " on" : ""), textContent: "Needs guidance", on: { click: () => {
      S.fo = 1;
      render();
    } } })),
    a.length ? a.map(card) : h("p", { class: "mu", textContent: "No doubts yet. Ask the first one above." })
  );
}
const HK = [["Smart India Hackathon", "Government of India", "A yearly national hackathon for college teams. Problem statements and the schedule are published on the official portal.", "https://www.sih.gov.in"], ["Devfolio hackathons", "Devfolio", "Live list of hackathons across India, open for registration.", "https://devfolio.co/hackathons"], ["Unstop hackathons", "Unstop", "Hackathons and coding competitions run by companies and colleges.", "https://unstop.com/hackathons"], ["Hack2skill", "Hack2skill", "Hackathons and innovation challenges from Indian and global companies.", "https://hack2skill.com"], ["Google Solution Challenge", "Google Developer Student Clubs", "A yearly challenge for students to build solutions with Google technologies.", "https://developers.google.com/community/gdsc-solution-challenge"], ["Devpost", "Devpost", "Online hackathons you can join from anywhere in India.", "https://devpost.com/hackathons"]];
let HU = [];
async function loadHU() {
  const r = await api("/hackathons");
  if (Array.isArray(r)) HU = r.map((x) => ({ id: x.hack_id, n: x.name, d: String(x.event_date).slice(0, 10), l: x.link || "", m: x.mode, c: x.city || "", by: x.shared_by }));
  S.hkl = 1;
  render(1);
}
function hack() {
  if (!S.hkl) loadHU();
  const f = {}, er = h("p", { class: "er" });
  f.n = h("input", { placeholder: "Hackathon name" });
  f.d = h("input", { type: "date" });
  f.l = h("input", { type: "url", placeholder: "https://…" });
  f.m = h("select", {}, ["Online", "Offline", "Hybrid"].map((x) => h("option", { textContent: x })));
  f.c = h("input", { placeholder: "City / state (optional)" });
  const add = async () => {
    if (!f.n.value.trim() || !f.d.value) {
      er.textContent = "Add a name and a date.";
      return;
    }
    if (f.l.value && !/^https:\/\//.test(f.l.value)) {
      er.textContent = "The link must start with https://";
      return;
    }
    const r = await api("/hackathons", { method: "POST", body: { name: f.n.value.trim(), event_date: f.d.value, link: f.l.value, mode: f.m.value, city: f.c.value.trim() } });
    if (r.error) {
      er.textContent = r.error;
      return;
    }
    await loadHU();
  };
  const up = HU.filter((x) => new Date(x.d) >= new Date((/* @__PURE__ */ new Date()).toDateString())).sort((a, b) => a.d.localeCompare(b.d));
  return h(
    "div",
    {},
    h("div", { class: "cd" }, h("h2", { textContent: "Hackathon alerts" }), h("p", { class: "mu", textContent: "Upcoming hackathons shared by CodeLoop members, plus the trusted places where Indian hackathons are listed. Always check dates on the official page." })),
    h("h3", { textContent: "Upcoming" }),
    h("div", { class: "gr" }, up.length ? up.map((x) => {
      const dl = Math.ceil((new Date(x.d) - new Date((/* @__PURE__ */ new Date()).toDateString())) / 864e5);
      return h("div", { class: "cd" }, h("h3", { textContent: x.n }), h("p", { class: "ok", textContent: dl === 0 ? "Today" : dl + " day" + (dl > 1 ? "s" : "") + " to go" }), h("p", { class: "mu", textContent: new Date(x.d).toLocaleDateString(void 0, { day: "numeric", month: "long", year: "numeric" }) + " · " + x.m + (x.c ? " · " + x.c : "") + " · shared by " + x.by }), /^https:\/\//.test(x.l || "") ? h("a", { class: "b g", href: x.l, target: "_blank", rel: "noopener noreferrer", textContent: "Open page ↗" }) : "");
    }) : [h("p", { class: "mu", textContent: "No upcoming hackathons added yet. Share one below." })]),
    h("div", { class: "cd" }, h("h3", { textContent: "Share a hackathon" }), h("label", {}, "Name", f.n), h("label", {}, "Date", f.d), h("label", {}, "Link", f.l), h("label", {}, "Mode", f.m), h("label", {}, "Location", f.c), er, h("button", { class: "b", textContent: "Add alert", on: { click: add } })),
    h("h3", { textContent: "Where regular hackathons are announced" }),
    h("div", { class: "gr" }, HK.map((x) => h("div", { class: "cd" }, h("h3", { textContent: x[0] }), h("p", { class: "mu", textContent: x[1] }), h("p", { textContent: x[2] }), h("a", { class: "b g", href: x[3], target: "_blank", rel: "noopener noreferrer", textContent: "Open site ↗" }))))
  );
}
function books() {
  const sec = (n, a) => [h("h3", { textContent: n }), h("div", { class: "gr" }, a.map((b) => h("div", { class: "cd" }, h("h3", { textContent: b[0] }), h("p", { textContent: b[1] }), b[2] ? h("a", { class: "b g", href: b[2], target: "_blank", rel: "noopener noreferrer", textContent: "Open ↗" }) : "")))];
  return h("div", {}, h("div", { class: "cd" }, h("h2", { textContent: "Reference books" }), h("p", { class: "mu", textContent: "Read these alongside the tutorials to go deeper." })), sec("JavaScript", JBK), sec("C", CBK));
}
(async () => {
  if (localStorage.getItem("token")) {
    const r = await api("/me");
    if (r && r.user) {
      await login({ id: r.user.id, nm: r.user.name, ro: r.user.role, em: r.user.email, dp: r.user.department, sm: r.user.semester });
      return;
    }
  }
  render();
})();
