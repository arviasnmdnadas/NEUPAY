const API_URL = 'http://localhost:5000/api/db';

async function getDB() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Server returned ${response.status}: ${text.slice(0, 60)}`);
    }
    return await response.json();
}

async function saveDB(db) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(db)
    });
    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Save failed ${response.status}: ${text.slice(0, 60)}`);
    }
}
