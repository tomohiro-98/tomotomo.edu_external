'use strict'

function showProfile(profile) {

    const app = document.getElementById("app");

    app.innerHTML = `
        <h1>${profile.title}</h1>

        <img
            src="${characters[profile.character].image}"
            width="200">

        <h2>${profile.name}</h2>

        <p>年齢：${profile.age}</p>

        <p>好きな色：${profile.color}</p>
    `;

    document.body.style.backgroundColor = profile.color;
}