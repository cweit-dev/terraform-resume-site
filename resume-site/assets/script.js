document.addEventListener('DOMContentLoaded', () => {

    // -------------------------------
    // DARK MODE
    // -------------------------------

    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    let savedTheme = null;

    try {
        savedTheme = localStorage.getItem('color-theme');
    } catch (error) {
        // Continue using system preferences if storage is unavailable.
    }

    const prefersDark =
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;

    const initialDark =
        savedTheme === 'dark' ||
        (!savedTheme && prefersDark);

    htmlElement.classList.toggle('dark', initialDark);

    function updateThemeButton() {
        if (!themeToggleBtn) return;

        const isDark = htmlElement.classList.contains('dark');

        themeToggleBtn.setAttribute(
            'aria-pressed',
            String(isDark)
        );

        themeToggleBtn.setAttribute(
            'aria-label',
            isDark ? 'Switch to light mode' : 'Switch to dark mode'
        );
    }

    updateThemeButton();

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {

            const isDark = htmlElement.classList.toggle('dark');

            try {
                localStorage.setItem(
                    'color-theme',
                    isDark ? 'dark' : 'light'
                );
            } catch (error) {
                // Theme still changes for this session.
            }

            updateThemeButton();
        });
    }


    // -------------------------------
    // VISITOR / PAGE VIEW COUNTER
    // -------------------------------

    const counterElement =
        document.getElementById('visitor-count');

    const apiUrl =
        'https://46ml85m8zb.execute-api.us-east-1.amazonaws.com/updateVisitorCount';

    if (counterElement) {

        counterElement.textContent = 'Loading...';

        fetch(apiUrl, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            },
            cache: 'no-store'
        })

        .then(response => {

            if (!response.ok) {
                throw new Error('Visitor counter request failed');
            }

            return response.json();

        })

        .then(data => {

            const count = Number(data.count);

            if (!Number.isSafeInteger(count) || count < 0) {
                throw new Error('Invalid visitor count response');
            }

            counterElement.textContent =
                new Intl.NumberFormat().format(count);

        })

        .catch(error => {

            console.error(
                'Visitor counter unavailable:',
                error
            );

            counterElement.textContent =
                'Temporarily unavailable';

        });
    }

});
