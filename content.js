const data = {};

for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    data[key] = localStorage.getItem(key);
}

console.log("LocalStorage Data:");
console.log(data);

alert(JSON.stringify(data, null, 2));