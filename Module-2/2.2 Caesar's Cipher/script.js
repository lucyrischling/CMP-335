/// JS OBJECT: holds both cipher algorithms
/// each one has a name and an encrypt function
const ciphers = {
    "1": {
        name: "Caesar shift (ROT13)",
        shift: 13,
        encrypt: function (text) {
            return caesarShift(text, this.shift);
        }
    },
    "2": {
        name: "Atbash",
        encrypt: function (text) {
            return atbash(text);
        }
    }
};

/// JS FORM: run getBaconIpsum when the form is submitted
const baconForm = document.getElementById("baconForm");
baconForm.addEventListener("submit", getBaconIpsum);

/// JS FUNCTION: calls the API and fills in the three output columns
async function getBaconIpsum(event) {
    /// stop the form from reloading the page
    event.preventDefault();

    /// read the user's choices from the form
    let type = baconForm.elements.type.value;
    let paras = baconForm.elements.paras.value;
    let algorithm = baconForm.elements.algorithm.value;

    let url = "https://baconipsum.com/api/?type=" + type + "&paras=" + paras;

    /// show the API call being made
    alert(url);

    let status = document.getElementById("statusMessage");
    status.textContent = "Loading...";
    status.className = "";

    try {
        let response = await fetch(url);

        /// fetch only fails on network errors, so check the status too
        if (!response.ok) {
            throw new Error("API returned status " + response.status);
        }

        /// the API sends back an array of paragraph strings
        let paragraphs = await response.json();

        /// column 2: raw JSON exactly as it came back
        document.getElementById("rawJson").textContent = JSON.stringify(paragraphs);

        /// column 3: one <p> per paragraph
        showParagraphs("formattedText", paragraphs);

        /// column 4: encrypt each paragraph with the chosen algorithm
        let cipher = ciphers[algorithm];
        let encrypted = [];
        for (let i = 0; i < paragraphs.length; i++) {
            encrypted.push(cipher.encrypt(paragraphs[i]));
        }
        showParagraphs("encryptedText", encrypted);

        status.textContent = paragraphs.length + " paragraph(s) encrypted with " + cipher.name + ".";
    } catch (error) {
        console.error(error);
        status.textContent = "Could not reach Bacon Ipsum: " + error.message;
        status.className = "error";
    }
}

/// Caesar cipher: move each letter forward by "shift" spots, wrapping Z back to A
function caesarShift(text, shift) {
    let result = "";

    for (let i = 0; i < text.length; i++) {
        let code = text.charCodeAt(i);

        if (code >= 65 && code <= 90) {
            /// uppercase A-Z
            result += String.fromCharCode(((code - 65 + shift) % 26) + 65);
        } else if (code >= 97 && code <= 122) {
            /// lowercase a-z
            result += String.fromCharCode(((code - 97 + shift) % 26) + 97);
        } else {
            /// spaces, punctuation and numbers stay the same
            result += text[i];
        }
    }

    return result;
}

/// Atbash cipher: flip the alphabet, A becomes Z, B becomes Y, and so on
function atbash(text) {
    let result = "";

    for (let i = 0; i < text.length; i++) {
        let code = text.charCodeAt(i);

        if (code >= 65 && code <= 90) {
            result += String.fromCharCode(90 - (code - 65));
        } else if (code >= 97 && code <= 122) {
            result += String.fromCharCode(122 - (code - 97));
        } else {
            result += text[i];
        }
    }

    return result;
}

/// put an array of strings on the page as <p> tags
/// (textContent instead of innerHTML so nothing from the API runs as HTML)
function showParagraphs(elementId, list) {
    let box = document.getElementById(elementId);
    box.textContent = "";

    for (let i = 0; i < list.length; i++) {
        let p = document.createElement("p");
        p.textContent = list[i];
        box.appendChild(p);
    }
}
