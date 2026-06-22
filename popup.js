const table = document.getElementById("storageTable");
const count = document.getElementById("count");
const search = document.getElementById("search");
const website = document.getElementById("website");

let storageData = {};

async function getStorage() {

    const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    try{
        website.textContent =
            new URL(tab.url).hostname;
    }catch{
        website.textContent = "Unknown";
    }

    const result =
        await chrome.scripting.executeScript({

        target:{
            tabId:tab.id
        },

        func:()=>{

            const data = {};

            for(
                let i = 0;
                i < localStorage.length;
                i++
            ){

                const key =
                    localStorage.key(i);

                data[key] =
                    localStorage.getItem(key);
            }

            return data;
        }
    });

    storageData = result[0].result;

    renderTable(storageData);
}

function renderTable(data){

    table.innerHTML = "";

    count.textContent =
        Object.keys(data).length +
        " Items";

    Object.entries(data)
    .forEach(([key,value])=>{

        const row =
            document.createElement("tr");

        row.innerHTML = `
        <td>${key}</td>

        <td class="value">
            ${value}
        </td>

        <td>

            <button
                class="action-btn copy"
                data-value="${encodeURIComponent(value)}">
                📋
            </button>

            <button
                class="action-btn edit"
                data-key="${key}">
                ✏️
            </button>

            <button
                class="action-btn delete"
                data-key="${key}">
                🗑️
            </button>

        </td>
        `;

        table.appendChild(row);
    });

    bindButtons();
}

function bindButtons(){

    document
    .querySelectorAll(".copy")
    .forEach(btn=>{

        btn.onclick = ()=>{

            navigator.clipboard.writeText(
                decodeURIComponent(
                    btn.dataset.value
                )
            );

            btn.innerText = "✓";
        };
    });

    document
    .querySelectorAll(".edit")
    .forEach(btn=>{

        btn.onclick = async ()=>{

            const key =
                btn.dataset.key;

            const newValue =
                prompt(
                    "Edit value",
                    storageData[key]
                );

            if(newValue === null)
                return;

            const [tab] =
                await chrome.tabs.query({
                    active:true,
                    currentWindow:true
                });

            await chrome.scripting.executeScript({

                target:{
                    tabId:tab.id
                },

                func:(k,v)=>{
                    localStorage.setItem(k,v);
                },

                args:[
                    key,
                    newValue
                ]
            });

            getStorage();
        };
    });

    document
    .querySelectorAll(".delete")
    .forEach(btn=>{

        btn.onclick = async ()=>{

            const key =
                btn.dataset.key;

            if(
                !confirm(
                    `Delete ${key}?`
                )
            ) return;

            const [tab] =
                await chrome.tabs.query({
                    active:true,
                    currentWindow:true
                });

            await chrome.scripting.executeScript({

                target:{
                    tabId:tab.id
                },

                func:(k)=>{
                    localStorage.removeItem(k);
                },

                args:[key]
            });

            getStorage();
        };
    });
}

search.addEventListener("input",()=>{

    const text =
        search.value.toLowerCase();

    const filtered = {};

    Object.entries(storageData)
    .forEach(([k,v])=>{

        if(
            k.toLowerCase()
            .includes(text) ||

            v.toLowerCase()
            .includes(text)
        ){
            filtered[k] = v;
        }
    });

    renderTable(filtered);
});

document
.getElementById("refresh")
.onclick = getStorage;

document
.getElementById("exportBtn")
.onclick = ()=>{

    const blob =
        new Blob(
            [
                JSON.stringify(
                    storageData,
                    null,
                    4
                )
            ],
            {
                type:
                "application/json"
            }
        );

    const url =
        URL.createObjectURL(blob);

    chrome.downloads.download({
        url:url,
        filename:
        "localStorage.json"
    });
};

document
.getElementById("clearBtn")
.onclick = async ()=>{

    const [tab] =
        await chrome.tabs.query({
            active:true,
            currentWindow:true
        });

    await chrome.scripting.executeScript({

        target:{
            tabId:tab.id
        },

        func:()=>{
            localStorage.clear();
        }
    });

    getStorage();
};

getStorage();