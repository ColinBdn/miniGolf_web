document.querySelectorAll('#historyTable thead th[data-col]').forEach(th => {
    let asc = true;

    th.addEventListener('click', () => {
        const tbody = document.querySelector('#historyTable tbody');
        const col = parseInt(th.dataset.col, 10);

        const rows = Array.from(tbody.querySelectorAll('tr'));

        rows.sort((a, b) => {
            let A = a.children[col].innerText.trim();
            let B = b.children[col].innerText.trim();

            // nombre
            if (!isNaN(A) && !isNaN(B)) {
                return asc ? A - B : B - A;
            }

            // date FR
            if (A.includes('/') && A.includes(':')) {
                const toDate = s => {
                    const [d, t] = s.split(' à ');
                    const [day, m, y] = d.split('/');
                    return new Date(`${y}-${m}-${day} ${t}`);
                };
                return asc ? toDate(A) - toDate(B) : toDate(B) - toDate(A);
            }

            return asc ? A.localeCompare(B, 'fr') : B.localeCompare(A, 'fr');
        });

        asc = !asc;
        rows.forEach(r => tbody.appendChild(r));
    });
});
