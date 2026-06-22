function el(tag, className, text) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text) e.textContent = text;
    return e;
}

async function loadNotes() {
    const btn = document.getElementById('refreshBtn');
    const spinner = document.getElementById('spinner');
    const notesList = document.getElementById('notesList');

    btn.disabled = true;
    spinner.classList.remove('hidden');

    try {
        const resp = await fetch('/api/notes');
        const notes = await resp.json();

        notesList.innerHTML = '';

        notes.forEach(note => {
            const li = el('li');

            li.appendChild(el('div', 'note-title', note.title));
            li.appendChild(el('div', 'note-meta', `Updated: ${note.updated}`));

            if (note.summary) {
                li.appendChild(el('div', 'note-summary', note.summary));
            }

            const tweetBtn = el('button', 'tweet-btn', 'Tweet');
            tweetBtn.addEventListener('click', () => {
                const tweet = `${note.title} – ${note.link}`;
                const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweet)}`;
                window.open(url, '_blank', 'noopener');
            });

            li.appendChild(tweetBtn);
            notesList.appendChild(li);
        });
    } catch (e) {
        notesList.innerHTML = `<li class="error">Failed to load notes: ${e}</li>`;
    } finally {
        spinner.classList.add('hidden');
        btn.disabled = false;
    }
}

document.getElementById('refreshBtn').addEventListener('click', loadNotes);
window.addEventListener('DOMContentLoaded', loadNotes);