// Språkbryteren [ NO | EN ]: bytter språk på siden og husker valget.
// Første valg gjøres i <head> (lagret valg, ellers nettleserens språk), så siden ikke blinker.
(function () {
    var knapper = document.querySelectorAll('.sprakvalg button');

    function settSprak(sprak) {
        document.documentElement.setAttribute('data-sprak', sprak);
        document.documentElement.setAttribute('lang', sprak === 'no' ? 'nb' : 'en');
        knapper.forEach(function (k) {
            k.setAttribute('aria-pressed', k.getAttribute('data-velg') === sprak ? 'true' : 'false');
        });
    }

    knapper.forEach(function (k) {
        k.addEventListener('click', function () {
            var sprak = k.getAttribute('data-velg');
            try { localStorage.setItem('sprak', sprak); } catch (e) {}
            settSprak(sprak);
        });
    });

    settSprak(document.documentElement.getAttribute('data-sprak'));
})();
