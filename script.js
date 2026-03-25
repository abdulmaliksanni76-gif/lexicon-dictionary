/**
 * Dictionary Application Logic
 * Fetches data from Free Dictionary API
 */

const input = document.getElementById('wordInput');
const searchBtn = document.getElementById('searchBtn');
const resultSection = document.getElementById('resultSection');
const statusArea = document.getElementById('statusArea');
const loader = document.getElementById('loader');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const meaningsContainer = document.getElementById('meaningsContainer');

const displayWord = document.getElementById('displayWord');
const phoneticText = document.getElementById('phoneticText');
const audioBtn = document.getElementById('audioBtn');
const wordAudio = document.getElementById('wordAudio');

/**
 * Main search function
 */
async function searchWord(word) {
    if (!word.trim()) return;

    // Reset UI state
    resultSection.classList.add('hidden');
    statusArea.classList.remove('hidden');
    loader.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    meaningsContainer.innerHTML = '';

    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        
        if (!response.ok) {
            throw new Error("We couldn't find definitions for that word. Try another!");
        }

        const data = await response.json();
        renderResult(data[0]);
    } catch (err) {
        loader.classList.add('hidden');
        errorMessage.classList.remove('hidden');
        errorText.innerText = err.message;
    }
}

/**
 * Updates the DOM with word information
 */
function renderResult(data) {
    loader.classList.add('hidden');
    statusArea.classList.add('hidden');
    resultSection.classList.remove('hidden');

    displayWord.innerText = data.word;
    phoneticText.innerText = data.phonetic || '';

    // Audio Handling
    const audioSrc = data.phonetics.find(p => p.audio !== '')?.audio;
    if (audioSrc) {
        wordAudio.src = audioSrc;
        audioBtn.classList.remove('hidden');
    } else {
        audioBtn.classList.add('hidden');
    }

    // Meaning Generation
    data.meanings.forEach(meaning => {
        const card = document.createElement('div');
        card.className = 'glass-card p-8 rounded-3xl shadow-sm mb-6';
        
        const definitionsHtml = meaning.definitions.slice(0, 3).map((def, index) => `
            <div class="mb-4 last:mb-0">
                <p class="text-slate-700 leading-relaxed">
                    <span class="font-bold text-indigo-400 mr-2">${index + 1}.</span> 
                    ${def.definition}
                </p>
                ${def.example ? `<p class="text-slate-400 text-sm mt-1 ml-6 italic">"${def.example}"</p>` : ''}
            </div>
        `).join('');

        card.innerHTML = `
            <div class="flex items-center gap-4 mb-6">
                <span class="text-sm font-bold uppercase tracking-widest text-indigo-500">${meaning.partOfSpeech}</span>
                <div class="h-[1px] bg-slate-200 flex-grow"></div>
            </div>
            <div>
                <h4 class="text-slate-400 text-sm font-semibold mb-3">DEFINITION</h4>
                ${definitionsHtml}
            </div>
            ${meaning.synonyms.length > 0 ? `
                <div class="mt-6 pt-6 border-t border-slate-100">
                    <h4 class="text-slate-400 text-sm font-semibold mb-2">SYNONYMS</h4>
                    <div class="flex flex-wrap gap-2">
                        ${meaning.synonyms.slice(0, 5).map(s => `<span class="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs rounded-full font-medium">${s}</span>`).join('')}
                    </div>
                </div>
            ` : ''}
        `;
        
        meaningsContainer.appendChild(card);
    });
}

// Event Listeners
searchBtn.addEventListener('click', () => searchWord(input.value));

input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchWord(input.value);
});

audioBtn.addEventListener('click', () => {
    wordAudio.play();
});